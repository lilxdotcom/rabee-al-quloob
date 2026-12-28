import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import ContentCard from "@/components/ContentCard";
import SearchInput from "@/components/SearchInput";
import EmptyState from "@/components/EmptyState";
import { contentToCard } from "@/lib/mappers";
import { parseSearchParams, type RawParams } from "@/lib/params";
import { getSeriesList, getTeachers, searchContent } from "@/lib/queries";
import type { ContentType } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "البحث في المحتوى",
  description: "ابحث في دروس وسلاسل ومحاضرات ولقاءات منصة ربيع القلوب.",
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const query = await parseSearchParams(searchParams);
  const page = Math.max(1, Number(query.page) || 1);
  const type = ["lesson", "lecture", "meeting"].includes(query.type ?? "")
    ? (query.type as ContentType)
    : undefined;
  const [teachers, series] = await Promise.all([getTeachers(), getSeriesList()]);

  // Search by series name: resolve matching series and filter by its lessons
  let seriesId = query.series;
  if (query.seriesName && !seriesId) {
    const term = query.seriesName.trim().toLowerCase();
    const match = series.find((s) => s.title.toLowerCase().includes(term));
    if (match) seriesId = match.id;
  }

  const { items, total } = seriesId
    ? await (async () => {
        const supabase = (await import("@/lib/supabase/server")).createSupabaseServerClient();
        const client = await supabase;
        if (!client) return { items: [], total: 0 };
        const { data: links } = await client
          .from("series_lessons")
          .select("content_id")
          .eq("series_id", seriesId);
        const ids = (links ?? []).map((l) => l.content_id);
        if (!ids.length) return { items: [], total: 0 };
        const all = await searchContent(query.q ?? "", {
          type,
          teacherId: query.teacher,
          featured: query.featured === "true",
        });
        const filtered = all.items.filter((i) => ids.includes(i.id));
        return { items: filtered.slice((page - 1) * 18, page * 18), total: filtered.length };
      })()
    : await searchContent(query.q ?? "", {
        type,
        teacherId: query.teacher,
        featured: query.featured === "true",
        page,
      });

  const totalPages = Math.max(1, Math.ceil(total / 18));
  const action = "/search";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <header className="mb-7">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">البحث في المحتوى</h1>
        <p className="mt-2 text-sm text-muted">ابحث بالعنوان أو الوصف أو اسم المعلم أو السلسلة.</p>
      </header>

      <form action={action} className="rounded-2xl border border-line bg-white p-4 card-shadow">
        <div className="flex flex-wrap gap-3">
          <SearchInput initial={query.q ?? ""} />
          <button type="submit" className="rounded-lg bg-brand px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
            بحث
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            تصفية:
          </span>
          <select name="type" defaultValue={query.type ?? ""} aria-label="نوع المحتوى" className="rounded-lg border border-line bg-warm px-3 py-2 text-sm">
            <option value="">كل الأقسام</option>
            <option value="lesson">الدروس</option>
            <option value="lecture">المحاضرات</option>
            <option value="meeting">اللقاءات</option>
          </select>
          <select name="series" defaultValue={query.series ?? ""} aria-label="السلسلة" className="rounded-lg border border-line bg-warm px-3 py-2 text-sm">
            <option value="">كل السلاسل</option>
            {series.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <select name="teacher" defaultValue={query.teacher ?? ""} aria-label="المعلم" className="rounded-lg border border-line bg-warm px-3 py-2 text-sm">
            <option value="">كل المعلمين</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="featured" value="true" defaultChecked={query.featured === "true"} className="accent-brand" />
            المميز فقط
          </label>
          <Link href="/search" className="mr-auto text-xs font-medium text-brand hover:underline">إعادة ضبط</Link>
        </div>
      </form>

      <p className="mt-6 text-sm text-muted">{total > 0 ? `${total} نتيجة` : "لا توجد نتائج"}</p>

      {items.length ? (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => <ContentCard key={item.id} item={contentToCard(item)} />)}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState variant="search" title="لا توجد نتائج مطابقة" description="جرّب كلمات بحث أخرى أو وسّع عوامل التصفية." />
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="صفحات البحث" className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const params = new URLSearchParams();
            Object.entries(query).forEach(([k, v]) => { if (v && k !== "page") params.set(k, v); });
            params.set("page", String(p));
            return (
              <Link key={p} href={`/search?${params.toString()}`} aria-current={p === page ? "page" : undefined}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium ${p === page ? "bg-brand text-white" : "border border-line bg-white"}`}>
                {p}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
