import type { Metadata } from "next";
import Link from "next/link";
import { Layers, Play } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { getAuthContext } from "@/lib/auth";
import { getSeriesList, getUserProgress } from "@/lib/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "السلاسل",
  description: "استكشف السلاسل التعليمية المنظّمة في منصة ربيع القلوب.",
};

export default async function SeriesPage() {
  const [series, ctx, supabase] = await Promise.all([
    getSeriesList(),
    getAuthContext(),
    createSupabaseServerClient(),
  ]);

  const seriesProgress = new Map<string, number>();
  if (ctx && supabase && series.length) {
    const [progress, links] = await Promise.all([
      getUserProgress(ctx.user.id, supabase),
      supabase.from("series_lessons").select("series_id, content_id").in(
        "series_id",
        series.map((s) => s.id),
      ),
    ]);
    const completed = new Set(progress.filter((p) => p.completed).map((p) => p.content_id));
    for (const s of series) {
      const lessons = (links.data ?? []).filter((l) => l.series_id === s.id);
      const done = lessons.filter((l) => completed.has(l.content_id)).length;
      seriesProgress.set(s.id, lessons.length ? Math.round((done / lessons.length) * 100) : 0);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <header className="mb-8">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">السلاسل التعليمية</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          سلاسل منظّمة تجمع الدروس على مراحل، لمساعدتك على التقدم خطوة بخطوة في رحلتك مع القرآن الكريم.
        </p>
      </header>

      {series.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {series.map((s) => {
            const pct = seriesProgress.get(s.id);
            return (
              <Link
                key={s.id}
                href={`/series/${s.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white card-shadow card-shadow-hover transition hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-light">
                  {s.cover_url ? (
                    <img
                      src={s.cover_url}
                      alt={`غلاف سلسلة ${s.title}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand to-brand-deep">
                      <img src="/brand/logo-white.webp" alt="" className="h-16 w-auto opacity-80" />
                    </div>
                  )}
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-brand/95 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Layers className="h-3.5 w-3.5" />
                    سلسلة
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-bold leading-snug text-ink group-hover:text-brand-deep">{s.title}</h2>
                  {s.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{s.description}</p>}
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-muted">
                    {s.teacher && <span>{s.teacher.name}</span>}
                    <span className="inline-flex items-center gap-1">
                      <Play className="h-3.5 w-3.5" />
                      {s.lesson_count ?? 0} درس
                    </span>
                  </div>
                  {pct !== undefined && (
                    <div className="mt-4 border-t border-line pt-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                        <span>تقدمك في السلسلة</span>
                        <span className="font-bold text-brand">{pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-brand-light">
                        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState title="لا توجد سلاسل منشورة بعد" />
      )}
    </div>
  );
}
