"use client";

import { Edit3, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { BenefitItem } from "@/lib/types";
import { adminApi } from "./api";

interface Form {
  id?: string;
  title: string;
  source_type: "verse" | "hadith";
  source_text: string;
  source_reference: string;
  benefit: string;
  explanation: string;
  is_published: boolean;
  sort_order: string;
}

const empty = (): Form => ({
  title: "", source_type: "verse", source_text: "", source_reference: "",
  benefit: "", explanation: "", is_published: true, sort_order: "0",
});

export default function AdminBenefitsManager() {
  const [rows, setRows] = useState<BenefitItem[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      setRows((await adminApi<{ data: BenefitItem[] }>("benefits")).data ?? []);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحميل"); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError("");
    setStatus("");
    const payload = {
      title: form.title,
      source_type: form.source_type,
      source_text: form.source_text,
      source_reference: form.source_reference,
      benefit: form.benefit,
      explanation: form.explanation,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
    };
    try {
      if (form.id) await adminApi("benefits", { method: "PATCH", id: form.id, body: payload });
      else await adminApi("benefits", { method: "POST", body: payload });
      setStatus("تم حفظ الفائدة بنجاح.");
      setForm(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الحفظ"); }
  }

  async function remove(row: BenefitItem) {
    if (!window.confirm(`حذف بطاقة «${row.title}»؟`)) return;
    try {
      await adminApi("benefits", { method: "DELETE", id: row.id });
      await load();
      setStatus("تم حذف الفائدة.");
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الحذف"); }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold text-ink">إدارة بطاقات الفوائد</h2><p className="text-sm text-muted">{rows.length} بطاقة</p></div>
        <button type="button" onClick={() => setForm(empty())} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
          <Plus className="h-4 w-4" /> إضافة فائدة
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {status && <p role="status" className="rounded-lg bg-brand-light px-4 py-2.5 text-sm text-brand-deep">{status}</p>}

      <div className="overflow-x-auto rounded-xl border border-line bg-white card-shadow">
        {rows.length ? (
          <table className="w-full min-w-[700px] text-right text-sm">
            <thead className="border-b border-line bg-warm text-xs text-muted">
              <tr><th className="px-4 py-3">العنوان</th><th className="px-3 py-3">المصدر</th><th className="px-3 py-3">الفائدة</th><th className="px-3 py-3">منشورة</th><th className="px-4 py-3">إجراءات</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3 font-bold">{r.title}</td>
                  <td className="px-3 py-3 text-muted">{r.source_type === "verse" ? "آية" : "حديث"} — {r.source_reference}</td>
                  <td className="max-w-[260px] truncate px-3 py-3 text-muted">{r.benefit}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${r.is_published ? "bg-brand-light text-brand-deep" : "bg-[#F2F4F3] text-muted"}`}>
                      {r.is_published ? "نعم" : "لا"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setForm({ id: r.id, title: r.title, source_type: r.source_type, source_text: r.source_text, source_reference: r.source_reference, benefit: r.benefit, explanation: r.explanation, is_published: r.is_published, sort_order: String(r.sort_order) })}
                        aria-label="تعديل" className="rounded-lg p-2 text-brand hover:bg-brand-light"><Edit3 className="h-4 w-4" /></button>
                      <button type="button" onClick={() => remove(r)} aria-label="حذف" className="rounded-lg p-2 text-[#A33B3B] hover:bg-[#FDF2F2]"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="p-10 text-center text-sm text-muted">لا توجد بطاقات فوائد بعد. أضف أول بطاقة من الزر أعلاه.</p>}
      </div>

      {form && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/45 p-4 py-8" role="dialog" aria-modal="true">
          <form onSubmit={save} className="w-full max-w-3xl space-y-4 rounded-2xl bg-white p-6 card-shadow">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="text-lg font-bold text-ink">{form.id ? "تعديل الفائدة" : "إضافة فائدة جديدة"}</h3>
              <button type="button" onClick={() => setForm(null)} aria-label="إغلاق" className="rounded-lg p-1.5 text-muted hover:bg-warm"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">عنوان البطاقة *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-sm font-bold">نوع المصدر *</label>
                <select value={form.source_type} onChange={(e) => setForm({ ...form, source_type: e.target.value as "verse" | "hadith" })} className="w-full rounded-lg border border-line px-3 py-2 text-sm">
                  <option value="verse">آية كريمة</option><option value="hadith">حديث شريف</option>
                </select></div>
              <div><label className="mb-1 block text-sm font-bold">المرجع *</label>
                <input value={form.source_reference} onChange={(e) => setForm({ ...form, source_reference: e.target.value })} required placeholder="سورة... الآية... / رواه البخاري..." className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">نص الآية أو الحديث *</label>
                <textarea rows={3} value={form.source_text} onChange={(e) => setForm({ ...form, source_text: e.target.value })} required className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">الفائدة المختصرة الظاهرة على البطاقة *</label>
                <textarea rows={2} value={form.benefit} onChange={(e) => setForm({ ...form, benefit: e.target.value })} required className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">الشرح الكامل في النافذة المنبثقة</label>
                <textarea rows={5} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-sm font-bold">ترتيب العرض</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div className="flex items-end"><label className="inline-flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="accent-brand h-4 w-4" /> منشورة
              </label></div>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-bold">إلغاء</button>
              <button type="submit" className="rounded-lg bg-brand px-6 py-2 text-sm font-bold text-white hover:bg-brand-deep">حفظ</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
