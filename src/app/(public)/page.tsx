import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import Hero from "@/components/Hero";
import NotificationBanner from "@/components/NotificationBanner";
import SocialLinksBar from "@/components/SocialLinksBar";
import { getAuthContext } from "@/lib/auth";
import { getNotificationBanner } from "@/lib/queries";
import VideoCarousel from "@/components/VideoCarousel";
import ContentCard from "@/components/ContentCard";
import EmptyState from "@/components/EmptyState";
import { contentToCard } from "@/lib/mappers";
import { getMostWatchedContent, getSelectedContent } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const ctx = await getAuthContext();
  const [mostWatched, selected, banner] = await Promise.all([
    getMostWatchedContent(12),
    getSelectedContent(),
    getNotificationBanner(ctx?.user.id),
  ]);

  return (
    <>
      <Hero />
      {banner && <NotificationBanner notification={banner} authenticated={Boolean(ctx)} />}
      <SocialLinksBar />

      <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-ink sm:text-2xl">الأكثر مشاهدة</h2>
            <p className="mt-1 text-sm text-muted">تُرتّب تلقائياً حسب عدد المشاهدات الحقيقية على المنصة</p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-medium text-brand-deep transition hover:border-brand"
          >
            <Search className="h-4 w-4" />
            استكشف كل المحتوى
          </Link>
        </div>
        {mostWatched.length ? (
          <VideoCarousel items={mostWatched.map(contentToCard)} />
        ) : (
          <EmptyState title="لا توجد فيديوهات بعد" />
        )}
      </section>

      <section className="border-t border-line bg-white/60">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">مختارات ربيع القلوب</h2>
              <p className="mt-1 text-sm text-muted">محتوى تعليمي مختار يجمع بين الحفظ والفهم والتدبر والعمل</p>
            </div>
            <Link
              href="/series"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-deep"
            >
              تصفح السلاسل
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          {selected.length ? (
            <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 min-[420px]:gap-4 lg:grid-cols-4 lg:gap-5">
              {selected.map((item) => (
                <ContentCard key={`${item.kind}-${item.id}`} item={item} compact />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="rounded-2xl bg-brand-light px-6 py-8 sm:px-12 sm:py-10">
          <h2 className="text-lg font-bold text-brand-deep sm:text-xl">ابدأ رحلتك مع القرآن</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink">
            تصفح السلاسل والدروس والفوائد واللقاءات، وسجّل حسابك لحفظ تقدمك والعودة من حيث وصلت.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/series" className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-deep">السلاسل</Link>
            <Link href="/lessons" className="rounded-lg border border-brand/30 bg-white px-4 py-2 text-sm font-bold text-brand-deep hover:border-brand">الدروس</Link>
            <Link href="/benefits" className="rounded-lg border border-brand/30 bg-white px-4 py-2 text-sm font-bold text-brand-deep hover:border-brand">الفوائد</Link>
            <Link href="/meetings" className="rounded-lg border border-brand/30 bg-white px-4 py-2 text-sm font-bold text-brand-deep hover:border-brand">اللقاءات</Link>
          </div>
        </div>
      </section>
    </>
  );
}
