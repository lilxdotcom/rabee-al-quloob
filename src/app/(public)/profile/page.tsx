import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, Play, TrendingUp } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ProfileSettingsForm from "@/components/ProfileSettingsForm";
import { requireUser } from "@/lib/auth";
import { getFollowedSeries, getUserProgress, percentComplete } from "@/lib/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "لوحة تعلمي",
  robots: { index: false, follow: false },
};

function ProgressRow({ progress }: { progress: Awaited<ReturnType<typeof getUserProgress>>[number] }) {
  const item = progress.content;
  if (!item) return null;
  const pct = percentComplete(progress);
  return (
    <Link
      href={`/watch/${item.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-line bg-white p-4 card-shadow card-shadow-hover sm:flex-row sm:items-center"
    >
      <div className="relative h-[68px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-brand-light">
        {item.thumbnail_url ? (
          <img src={item.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-brand"><Play className="h-5 w-5" /></div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="line-clamp-1 text-sm font-bold text-ink group-hover:text-brand-deep">{item.title}</h3>
          {progress.completed && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-light">
            <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs font-bold text-brand">{pct}%</span>
        </div>
        <p className="mt-1.5 text-[11px] text-muted">
          آخر نشاط: {new Intl.DateTimeFormat("ar", { dateStyle: "short", timeStyle: "short" }).format(new Date(progress.last_watched_at))}
        </p>
      </div>
    </Link>
  );
}

export default async function ProfilePage() {
  const ctx = await requireUser();
  const supabase = await createSupabaseServerClient();
  const [progress, followed] = supabase
    ? await Promise.all([getUserProgress(ctx.user.id, supabase), getFollowedSeries(ctx.user.id, supabase)])
    : [[], []];

  const inProgress = progress.filter((p) => !p.completed);
  const completed = progress.filter((p) => p.completed);

  const followedWithProgress = await Promise.all(
    followed.map(async (s) => {
      if (!supabase) return { series: s, pct: 0 };
      const { data: links } = await supabase
        .from("series_lessons")
        .select("content_id")
        .eq("series_id", s.id);
      const doneIds = new Set(completed.map((p) => p.content_id));
      const total = links?.length ?? 0;
      const done = (links ?? []).filter((l) => doneIds.has(l.content_id)).length;
      return { series: s, pct: total ? Math.round((done / total) * 100) : 0 };
    }),
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="rounded-2xl bg-brand px-6 py-7 text-white sm:px-9">
        <h1 className="text-2xl font-extrabold">مرحباً بك في ربيع القلوب</h1>
        <p className="mt-1.5 text-sm text-white/85">
          {ctx.fullName ? `${ctx.fullName}، ` : ""}تابع رحلتك التعليمية من حيث وصلت.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <div className="rounded-xl bg-white/12 px-4 py-3">
            <p className="text-xs text-white/80">المحتوى الذي شاهدته</p>
            <p className="mt-0.5 text-2xl font-bold">{progress.length}</p>
          </div>
          <div className="rounded-xl bg-white/12 px-4 py-3">
            <p className="text-xs text-white/80">مكتمل</p>
            <p className="mt-0.5 text-2xl font-bold">{completed.length}</p>
          </div>
          <div className="rounded-xl bg-white/12 px-4 py-3">
            <p className="text-xs text-white/80">قيد المتابعة</p>
            <p className="mt-0.5 text-2xl font-bold">{inProgress.length}</p>
          </div>
          <div className="rounded-xl bg-white/12 px-4 py-3">
            <p className="text-xs text-white/80">سلاسل تتابعها</p>
            <p className="mt-0.5 text-2xl font-bold">{followed.length}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 inline-flex items-center gap-2 text-lg font-bold text-ink">
              <Play className="h-5 w-5 text-brand" />
              تابع من حيث وصلت
            </h2>
            {inProgress.length ? (
              <div className="space-y-3">{inProgress.slice(0, 5).map((p) => <ProgressRow key={p.id} progress={p} />)}</div>
            ) : (
              <EmptyState title="لا يوجد محتوى قيد المتابعة" description="ابدأ بمشاهدة درس أو سلسلة ليظهر تقدمك هنا." />
            )}
          </section>

          <section>
            <h2 className="mb-4 inline-flex items-center gap-2 text-lg font-bold text-ink">
              <Clock className="h-5 w-5 text-brand" />
              المحتوى الذي شاهدته
            </h2>
            {progress.length ? (
              <div className="space-y-3">{progress.map((p) => <ProgressRow key={p.id} progress={p} />)}</div>
            ) : (
              <EmptyState title="لم تشاهد أي محتوى بعد" />
            )}
          </section>

          <section>
            <h2 className="mb-4 inline-flex items-center gap-2 text-lg font-bold text-ink">
              <CheckCircle2 className="h-5 w-5 text-brand" />
              المحتوى المكتمل
            </h2>
            {completed.length ? (
              <div className="space-y-3">{completed.map((p) => <ProgressRow key={p.id} progress={p} />)}</div>
            ) : (
              <p className="rounded-xl border border-line bg-white p-5 text-sm text-muted">لا يوجد محتوى مكتمل بعد.</p>
            )}
          </section>

          <section>
            <h2 className="mb-4 inline-flex items-center gap-2 text-lg font-bold text-ink">
              <TrendingUp className="h-5 w-5 text-brand" />
              السلاسل التي تتابعها ونسبة تقدمك
            </h2>
            {followedWithProgress.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {followedWithProgress.map(({ series, pct }) => (
                  <Link key={series.id} href={`/series/${series.slug}`}
                    className="rounded-xl border border-line bg-white p-5 card-shadow card-shadow-hover">
                    <h3 className="font-bold text-ink">{series.title}</h3>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted">
                      <span>نسبة تقدمك</span>
                      <span className="font-bold text-brand">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-light">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-line bg-white p-5 text-sm text-muted">
                لا تتابع أي سلسلة حالياً. <Link href="/series" className="font-bold text-brand hover:underline">تصفح السلاسل</Link>
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-6 card-shadow">
            <h2 className="mb-4 text-base font-bold text-ink">الملف الشخصي</h2>
            <ProfileSettingsForm initialName={ctx.fullName} email={ctx.user.email ?? ""} />
          </section>
          <section className="rounded-2xl border border-line bg-white p-6 card-shadow">
            <h2 className="mb-3 text-base font-bold text-ink">آخر نشاط</h2>
            {progress.length ? (
              <ul className="space-y-3 text-xs text-muted">
                {progress.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-2 border-b border-line pb-2 last:border-0">
                    <span className="line-clamp-1 font-medium text-ink">{p.content?.title}</span>
                    <span className="shrink-0">{new Intl.DateTimeFormat("ar", { dateStyle: "short" }).format(new Date(p.last_watched_at))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted">لا يوجد نشاط مسجّل بعد.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
