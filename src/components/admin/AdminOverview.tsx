"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "./api";

interface Overview {
  stats: {
    users: number;
    publishedContent: number;
    series: number;
    lessons: number;
    meetings: number;
    benefits: number;
  };
  topViewed: { id: string; title: string; view_count: number }[];
  recent: { id: string; title: string; content_type: string; is_published: boolean; updated_at: string; view_count?: number }[];
}

const LABELS: Record<string, string> = { lesson: "درس", lecture: "محاضرة", meeting: "لقاء" };

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<Overview>("overview").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-[#A33B3B]">{error}</p>;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>;

  const cards = [
    { label: "إجمالي المستخدمين", value: data.stats.users, href: "/dashboard/users" },
    { label: "المحتوى المنشور", value: data.stats.publishedContent, href: "/dashboard/content" },
    { label: "السلاسل", value: data.stats.series, href: "/dashboard/series" },
    { label: "الدروس", value: data.stats.lessons, href: "/dashboard/lessons" },
    { label: "بطاقات الفوائد", value: data.stats.benefits, href: "/dashboard/benefits" },
    { label: "اللقاءات", value: data.stats.meetings, href: "/dashboard/meetings" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-ink">نظرة عامة</h2>
        <p className="mt-1 text-sm text-muted">ملخص منصة ربيع القلوب</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-xl border border-line bg-white p-5 card-shadow hover:border-brand">
            <p className="text-xs font-medium text-muted">{c.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-deep">{c.value}</p>
          </Link>
        ))}
      </div>

      {data.topViewed?.length > 0 && (
        <section className="rounded-xl border border-line bg-white p-5 card-shadow">
          <h3 className="mb-4 text-base font-bold text-ink">الأكثر مشاهدة</h3>
          <ol className="space-y-2 text-sm">
            {data.topViewed.map((v, i) => (
              <li key={v.id} className="flex items-center justify-between gap-3 border-b border-line/70 pb-2 last:border-0">
                <span className="truncate"><span className="ml-2 font-bold text-brand">{i + 1}.</span>{v.title}</span>
                <span className="shrink-0 rounded-md bg-brand-light px-2 py-0.5 text-xs font-bold text-brand-deep">{v.view_count} مشاهدة</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="rounded-xl border border-line bg-white p-5 card-shadow">
        <h3 className="mb-4 text-base font-bold text-ink">أحدث المحتوى المضاف</h3>
        {data.recent.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr><th className="pb-3">العنوان</th><th className="pb-3">النوع</th><th className="pb-3">الحالة</th><th className="pb-3">آخر تحديث</th></tr>
              </thead>
              <tbody>
                {data.recent.map((r) => (
                  <tr key={r.id} className="border-b border-line/70 last:border-0">
                    <td className="py-3 font-medium">{r.title}</td>
                    <td className="py-3 text-muted">{LABELS[r.content_type] ?? r.content_type}</td>
                    <td className="py-3">
                      <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${r.is_published ? "bg-brand-light text-brand-deep" : "bg-[#F2F4F3] text-muted"}`}>
                        {r.is_published ? "منشور" : "مسودة"}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-muted">{new Intl.DateTimeFormat("ar", { dateStyle: "short" }).format(new Date(r.updated_at))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">لا يوجد محتوى بعد. يمكنك إضافة أول عنصر من قسم إدارة المحتوى.</p>
        )}
      </section>
    </div>
  );
}
