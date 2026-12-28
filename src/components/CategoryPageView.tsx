import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ContentCard from "./ContentCard";
import EmptyState from "./EmptyState";
import FilterBar from "./FilterBar";
import { contentToCard } from "@/lib/mappers";
import type { ContentItem, ContentType } from "@/lib/types";

export default function CategoryPageView({
  title,
  subtitle,
  type,
  items,
  total,
  page,
  pageSize,
  teachers,
  query,
}: {
  title: string;
  subtitle: string;
  type: ContentType;
  items: ContentItem[];
  total: number;
  page: number;
  pageSize: number;
  teachers: { id: string; name: string }[];
  query: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const buildPageHref = (p: number) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v && k !== "page") params.set(k, v);
    });
    params.set("page", String(p));
    return `?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <header className="mb-7">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">{subtitle}</p>
      </header>

      <FilterBar teachers={teachers} />

      <div className="mt-6 mb-4 flex items-center justify-between text-sm text-muted">
        <span>{total > 0 ? `عرض ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} من ${total}` : "لا توجد نتائج"}</span>
      </div>

      {items.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <ContentCard key={item.id} item={contentToCard(item)} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={query.q ? "لا توجد نتائج مطابقة للبحث" : "لا يوجد محتوى منشور في هذا القسم بعد"}
          description={query.q ? "جرّب كلمات بحث أخرى أو أزل عوامل التصفية." : "سيظهر المحتوى هنا فور إضافته ونشره."}
          variant={query.q ? "search" : "content"}
        />
      )}

      {totalPages > 1 && (
        <nav aria-label="صفحات النتائج" className="mt-10 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={buildPageHref(page - 1)} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink hover:border-brand">
              <ChevronRight className="h-4 w-4" />
              السابق
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => Math.abs(p - page) <= 2 || p === 1 || p === totalPages)
            .map((p, idx, arr) => (
              <span key={p} className="flex items-center gap-2">
                {idx > 0 && p - arr[idx - 1] > 1 && <span className="text-muted">…</span>}
                <Link
                  href={buildPageHref(p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium ${
                    p === page ? "bg-brand text-white" : "border border-line bg-white text-ink hover:border-brand"
                  }`}
                >
                  {p}
                </Link>
              </span>
            ))}
          {page < totalPages && (
            <Link href={buildPageHref(page + 1)} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink hover:border-brand">
              التالي
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </nav>
      )}
      <span className="sr-only">{type}</span>
    </div>
  );
}
