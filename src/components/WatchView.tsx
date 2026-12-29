import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calendar, CheckCircle2, Clock, ListChecks, User } from "lucide-react";
import ContentCard from "./ContentCard";
import ViewTracker from "./ViewTracker";
import YouTubePlayer from "./YouTubePlayer";
import { getAuthContext } from "@/lib/auth";
import { CATEGORY_LABELS, CATEGORY_ROUTES } from "@/lib/constants";
import { contentToCard } from "@/lib/mappers";
import { getContentBySlug, getProgressForContent, getRelatedContent } from "@/lib/queries";
import { formatDuration } from "@/lib/youtube";

export async function watchMetadata(slug: string): Promise<Metadata> {
  const item = await getContentBySlug(slug);
  if (!item) return { title: "المحتوى غير موجود" };
  return {
    title: item.title,
    description: item.description || item.summary || `شاهد ${item.title} في منصة ربيع القلوب.`,
    openGraph: {
      title: item.title,
      description: item.description || undefined,
      images: item.thumbnail_url ? [item.thumbnail_url] : undefined,
    },
  };
}

export default async function WatchView({ slug }: { slug: string }) {
  const [item, ctx] = await Promise.all([getContentBySlug(slug), getAuthContext()]);
  if (!item) notFound();

  const [progress, related] = await Promise.all([
    ctx ? getProgressForContent(ctx.user.id, item.id) : Promise.resolve(null),
    getRelatedContent(item, 4),
  ]);
  const duration = formatDuration(item.duration_seconds);
  const isFutureMeeting = item.content_type === "meeting" && item.meeting_date && new Date(item.meeting_date) > new Date();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
      <nav aria-label="مسار التنقل" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href={CATEGORY_ROUTES[item.content_type]} className="inline-flex items-center gap-1 hover:text-brand">
          <ArrowRight className="h-4 w-4" />
          {CATEGORY_PLURAL[item.content_type]}
        </Link>
        {item.series?.find((link) => link.series)?.series && (
          <>
            <span>/</span>
            <Link href={`/series/${item.series.find((link) => link.series)!.series!.slug}`} className="hover:text-brand">
              {item.series.find((link) => link.series)!.series!.title}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <ViewTracker contentId={item.id} />
          <YouTubePlayer
            youtubeUrl={item.youtube_url}
            contentId={item.id}
            resumeAt={progress?.position_seconds ?? 0}
            authenticated={Boolean(ctx)}
            initiallyCompleted={progress?.completed ?? false}
          />

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-brand px-2.5 py-1 text-xs font-bold text-white">
                {CATEGORY_LABELS[item.content_type]}
              </span>
              {isFutureMeeting && (
                <span className="rounded-md bg-[#FFF4E5] px-2.5 py-1 text-xs font-bold text-[#9A5B00]">
                  لقاء مجدول
                </span>
              )}
              {progress?.completed && (
                <span className="inline-flex items-center gap-1 rounded-md bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-deep">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  مكتمل
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-snug text-ink sm:text-3xl">{item.title}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {item.teacher && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4 text-brand" />
                  {item.teacher.name}
                </span>
              )}
              {duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-brand" />
                  {duration}
                </span>
              )}
              {item.meeting_date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-brand" />
                  {new Intl.DateTimeFormat("ar", { dateStyle: "long" }).format(new Date(item.meeting_date))}
                </span>
              )}
            </div>

            {item.description && (
              <p className="mt-5 text-[15px] leading-8 text-ink/90">{item.description}</p>
            )}
          </div>

          <div className="mt-8 space-y-6">
            <section className="rounded-2xl border border-line bg-white p-6 card-shadow">
              <h2 className="text-lg font-bold text-brand-deep">مختصر المحتوى</h2>
              {item.summary ? (
                <p className="mt-3 whitespace-pre-line text-sm leading-8 text-ink/90">{item.summary}</p>
              ) : (
                <p className="mt-3 text-sm leading-7 text-muted">لم يُضف مختصر لهذا المحتوى بعد.</p>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-white p-6 card-shadow">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-brand-deep">
                <ListChecks className="h-5 w-5" />
                الفوائد
              </h2>
              {item.benefits.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {item.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-7 text-ink/90">
                      <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-7 text-muted">لم تُضف فوائد لهذا المحتوى بعد.</p>
              )}
            </section>
          </div>
        </div>

        <aside className="space-y-5">
          {ctx && progress && (
            <div className="rounded-2xl border border-line bg-white p-5 card-shadow">
              <h2 className="text-sm font-bold text-ink">تقدمك في هذا المحتوى</h2>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-light">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{
                    width: `${progress.completed ? 100 : progress.duration_seconds > 0 ? Math.min(100, Math.round((progress.position_seconds / progress.duration_seconds) * 100)) : 0}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                {progress.completed ? "مكتمل" : `آخر مشاهدة: ${new Intl.DateTimeFormat("ar", { dateStyle: "short", timeStyle: "short" }).format(new Date(progress.last_watched_at))}`}
              </p>
            </div>
          )}

          {!ctx && (
            <div className="rounded-2xl bg-brand-light p-5">
              <h2 className="text-sm font-bold text-brand-deep">احفظ مسيرتك التعليمية</h2>
              <p className="mt-2 text-xs leading-6 text-ink/85">
                أنشئ حساباً مجانياً لحفظ تقدمك في الدروس والسلاسل والعودة من حيث وصلت على أي جهاز.
              </p>
              <div className="mt-3 flex gap-2">
                <Link href="/register" className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-deep">إنشاء حساب</Link>
                <Link href="/login" className="rounded-lg border border-brand/30 bg-white px-3 py-2 text-xs font-bold text-brand-deep">دخول</Link>
              </div>
            </div>
          )}

          <section>
            <h2 className="mb-3 text-base font-bold text-ink">محتوى ذو صلة</h2>
            {related.length ? (
              <div className="space-y-3">
                {related.map((r) => (
                  <ContentCard key={r.id} item={contentToCard(r)} compact />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-white p-4 text-xs text-muted">لا يوجد محتوى ذو صلة حالياً.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

const CATEGORY_PLURAL = {
  lesson: "الدروس",
  lecture: "المحاضرات",
  meeting: "اللقاءات",
} as const;
