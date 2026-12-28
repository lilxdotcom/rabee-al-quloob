"use client";

import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CATEGORY_LABELS } from "@/lib/constants";
import { adminApi } from "./api";

type Item = {
  id: string;
  title: string;
  is_published: boolean;
  is_featured: boolean;
  is_selected: boolean;
  content_type?: string;
};

export default function AdminHomepageManager() {
  const [content, setContent] = useState<Item[]>([]);
  const [series, setSeries] = useState<Item[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([
        adminApi<{ data: Item[] }>("content"),
        adminApi<{ data: Item[] }>("series"),
      ]);
      setContent(c.data ?? []);
      setSeries(s.data ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحميل"); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function toggle(table: "content" | "series", row: Item, key: "is_featured" | "is_selected" | "is_published") {
    try {
      await adminApi(table, { method: "PATCH", id: row.id, body: { [key]: !row[key] } });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحديث"); }
  }

  function renderTable(title: string, table: "content" | "series", rows: Item[]) {
    return (
      <section className="rounded-xl border border-line bg-white p-5 card-shadow">
        <h3 className="mb-4 text-base font-bold text-ink">{title}</h3>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-right text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr><th className="pb-3">العنوان</th><th className="pb-3">منشور</th><th className="pb-3">شريط الفيديو (مميز)</th><th className="pb-3">مختارات الرئيسية</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line/70 last:border-0">
                    <td className="py-3 font-medium">{r.title}{r.content_type && <span className="mr-2 text-xs text-muted">({CATEGORY_LABELS[r.content_type as keyof typeof CATEGORY_LABELS] ?? r.content_type})</span>}</td>
                    {([["is_published", "نشر"], ["is_featured", "شريط الفيديو"], ["is_selected", "مختارات"]] as const).map(([key, label]) => (
                      <td key={key} className="py-3">
                        <button type="button" onClick={() => toggle(table, r, key)} aria-label={`${label}: ${r[key] ? "مفعّل" : "غير مفعّل"}`}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${r[key] ? "border-brand bg-brand text-white" : "border-line bg-warm text-muted"}`}>
                          <Check className="h-3.5 w-3.5" /> {r[key] ? "مفعّل" : "لا"}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-muted">لا توجد عناصر.</p>}
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold text-ink">إدارة محتوى الصفحة الرئيسية</h2><p className="text-sm text-muted">حدّد ما يظهر في شريط الفيديو وفي شبكة «مختارات ربيع القلوب».</p></div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {renderTable("المحتوى (دروس / محاضرات / لقاءات)", "content", content)}
      {renderTable("السلاسل", "series", series)}
    </div>
  );
}
