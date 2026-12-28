import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, Play } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import FollowSeriesButton from "@/components/FollowSeriesButton";
import { getAuthContext } from "@/lib/auth";
import { getSeriesBySlug, getUserProgress } from "@/lib/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDuration } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);
  return {
    title: series?.title ?? "السلسلة",
    description: series?.description || "سلسلة تعليمية في منصة ربيع القلوب.",
    openGraph: series?.cover_url ? { images: [series.cover_url] } : undefined,
  };
}

export default async function SeriesDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [series, ctx, supabase] = await Promise.all([
    getSeriesBySlug(slug),
    getAuthContext(),
    createSupabaseServerClient(),
  ]);
  if (!series) notFound();

  let completedIds = new Set<string>();
  let following = false;
  if (ctx && supabase) {
    const [progress, follow] = await Promise.all([
      getUserProgress(ctx.user.id, supabase),
      supabase.from("series_follows").select("series_id").eq("series_id", series.id).eq("user_id", ctx.user.id).maybeSingle(),
    ]);
    completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.content_id));
    following = Boolean(follow.data);
  }

  const lessons = series.lessons ?? [];
  const doneCount = lessons.filter((l) => completedIds.has(l.id)).length;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-10">
      <nav aria-label="مسار التنقل" className="mb-6 text-sm text-muted">
        <Link href="/series" className="inline-flex items-center gap-1 hover:text-brand">
          <ArrowRight className="h-4 w-4" />
          السلاسل
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-2xl border border-line bg-white card-shadow">
          <div className="relative aspect-video w-full bg-brand-light">
            {series.cover_url ? (
              <img src={series.cover_url} alt={`غلاف ${series.title}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand to-brand-deep">
                <img src="/brand/logo-white.webp" alt="" className="h-20 w-auto opacity-80" />
              </div>
            )}
          </div>
          <div className="p-6">
            <span className="rounded-md bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-deep">سلسلة تعليمية</span>
            <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">{series.title}</h1>
            {series.description && <p className="mt-3 text-sm leading-7 text-muted">{series.description}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted">
              {series.teacher && <span>المقدّم: <strong className="text-ink">{series.teacher.name}</strong></span>}
              <span>{lessons.length} درس</span>
            </div>

            {ctx && lessons.length > 0 && (
              <div className="mt-5 rounded-xl bg-warm p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">تقدمك في السلسلة</span>
                  <span className="font-bold text-brand">{pct}% ({doneCount} من {lessons.length})</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-brand-light">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <FollowSeriesButton seriesId={series.id} initialFollowing={following} authenticated={Boolean(ctx)} />
              {!ctx && (
                <Link href="/register" className="inline-flex items-center rounded-lg border border-brand/30 bg-white px-4 py-2.5 text-sm font-bold text-brand-deep hover:border-brand">
                  سجّل لحفظ تقدمك
                </Link>
              )}
            </div>
          </div>
        </div>

        <section>
          <h2 className="mb-4 text-lg font-bold text-ink">دروس السلسلة</h2>
          {lessons.length ? (
            <ol className="space-y-3">
              {lessons.map((lesson, index) => {
                const duration = formatDuration(lesson.duration_seconds);
                const done = completedIds.has(lesson.id);
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/watch/${lesson.slug}`}
                      className="group flex items-center gap-4 rounded-xl border border-line bg-white p-3.5 card-shadow card-shadow-hover transition hover:border-brand/50"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-light text-sm font-bold text-brand-deep">
                        {index + 1}
                      </span>
                      <div className="relative h-[62px] w-[110px] shrink-0 overflow-hidden rounded-lg bg-brand-light">
                        {lesson.thumbnail_url ? (
                          <img src={lesson.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full place-items-center text-brand"><Play className="h-5 w-5" /></div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-bold text-ink group-hover:text-brand-deep">{lesson.title}</h3>
                        <div className="mt-1 flex items-center gap-3 text-xs text-muted">
                          {duration && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{duration}</span>}
                          {done && <span className="inline-flex items-center gap-1 font-medium text-brand"><CheckCircle2 className="h-3.5 w-3.5" />مكتمل</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <EmptyState title="لا توجد دروس منشورة في هذه السلسلة بعد" />
          )}
        </section>
      </div>
    </div>
  );
}
