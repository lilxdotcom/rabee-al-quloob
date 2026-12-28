"use client";

import { ArrowDown, ArrowUp, Check, Edit3, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Series, Teacher } from "@/lib/types";
import { adminApi } from "./api";

type SeriesRow = Series & {
  teacher?: { id: string; name: string } | null;
  series_lessons?: { content_id: string; sort_order: number; content: { id: string; title: string; slug: string; is_published: boolean } | null }[];
};
type ContentOption = { id: string; title: string; content_type: string; is_published: boolean };

interface SeriesForm {
  id?: string;
  title: string;
  slug: string;
  description: string;
  cover_url: string;
  teacher_id: string;
  sort_order: string;
  is_published: boolean;
  is_featured: boolean;
  is_selected: boolean;
}

const empty = (): SeriesForm => ({
  title: "", slug: "", description: "", cover_url: "", teacher_id: "", sort_order: "0",
  is_published: false, is_featured: false, is_selected: false,
});

export default function AdminSeriesManager() {
  const [rows, setRows] = useState<SeriesRow[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [lessons, setLessons] = useState<ContentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState<SeriesForm | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [addLesson, setAddLesson] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, t, c] = await Promise.all([
        adminApi<{ data: SeriesRow[] }>("series"),
        adminApi<{ data: Teacher[] }>("teachers"),
        adminApi<{ data: ContentOption[] }>("content"),
      ]);
      setRows(s.data ?? []);
      setTeachers(t.data ?? []);
      setLessons(c.data ?? []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذّر التحميل");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const slug = form.slug.trim() || `series-${Date.now().toString(36)}`;
    if (!/^[a-z0-9-]+$/.test(slug)) return setError("الرابط المختصر غير صالح.");
    const payload = {
      title: form.title, slug, description: form.description,
      cover_url: form.cover_url, teacher_id: form.teacher_id || null,
      sort_order: Number(form.sort_order) || 0,
      is_published: form.is_published, is_featured: form.is_featured, is_selected: form.is_selected,
    };
    try {
      if (form.id) await adminApi("series", { method: "PATCH", id: form.id, body: payload });
      else await adminApi("series", { method: "POST", body: payload });
      setStatus("تم حفظ السلسلة بنجاح.");
      setForm(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر الحفظ");
    }
  }

  async function toggle(row: SeriesRow, key: "is_published" | "is_featured" | "is_selected") {
    await adminApi("series", { method: "PATCH", id: row.id, body: { [key]: !row[key] } });
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [key]: !r[key] } : r)));
  }

  async function remove(row: SeriesRow) {
    if (!window.confirm(`حذف سلسلة «${row.title}»؟ سيتم إزالة ربط دروسها من السلسلة دون حذف الدروس.`)) return;
    try {
      await adminApi("series", { method: "DELETE", id: row.id });
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الحذف"); }
  }

  async function attachLesson(seriesId: string) {
    const contentId = addLesson[seriesId];
    if (!contentId) return;
    const current = (rows.find((r) => r.id === seriesId)?.series_lessons ?? [])
      .map((l) => l.sort_order ?? 0);
    const nextOrder = current.length ? Math.max(...current) + 1 : 1;
    try {
      await adminApi("series-lessons", { method: "POST", body: { series_id: seriesId, content_id: contentId, sort_order: nextOrder } });
      setAddLesson((prev) => ({ ...prev, [seriesId]: "" }));
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر إضافة الدرس"); }
  }

  async function detachLesson(seriesId: string, contentId: string) {
    if (!window.confirm("إزالة الدرس من هذه السلسلة؟")) return;
    await adminApi("series-lessons", { method: "DELETE", id: contentId, query: `series_id=${seriesId}` });
    await load();
  }

  async function moveLesson(seriesId: string, contentId: string, newOrder: number) {
    await adminApi("series-lessons", { method: "PATCH", body: { series_id: seriesId, content_id: contentId, sort_order: newOrder } });
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold text-ink">إدارة السلاسل</h2><p className="text-sm text-muted">{rows.length} سلسلة</p></div>
        <button type="button" onClick={() => setForm(empty())} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
          <Plus className="h-4 w-4" /> إضافة سلسلة
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {status && <p role="status" className="rounded-lg bg-brand-light px-4 py-2.5 text-sm text-brand-deep">{status}</p>}

      {loading ? <div className="skeleton h-48 rounded-xl" /> : rows.length ? (
        <div className="space-y-3">
          {rows.map((s) => {
            const sl = (s.series_lessons ?? []).slice().sort((a, b) => a.sort_order - b.sort_order);
            const used = new Set(sl.map((x) => x.content_id));
            const available = lessons.filter((l) => !used.has(l.id) && l.content_type === "lesson");
            return (
              <div key={s.id} className="rounded-xl border border-line bg-white p-4 card-shadow">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-ink">{s.title} <span className="mr-2 text-xs font-normal text-muted">({sl.length} درس)</span></h3>
                    <p className="text-xs text-muted" dir="ltr">{s.slug}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {([["is_published", "نشر"], ["is_featured", "مميز"], ["is_selected", "مختار"]] as const).map(([key, label]) => (
                      <button key={key} type="button" onClick={() => toggle(s, key)} title={label}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${s[key] ? "border-brand bg-brand text-white" : "border-line bg-warm text-muted"}`}>
                        <Check className="h-3.5 w-3.5" /> {label}
                      </button>
                    ))}
                    <button type="button" onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                      className="rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-brand-deep">الدروس</button>
                    <button type="button" onClick={() => setForm({ id: s.id, title: s.title, slug: s.slug, description: s.description, cover_url: s.cover_url ?? "", teacher_id: s.teacher_id ?? "", sort_order: String(s.sort_order), is_published: s.is_published, is_featured: s.is_featured, is_selected: s.is_selected })}
                      aria-label="تعديل السلسلة" className="rounded-lg p-2 text-brand hover:bg-brand-light"><Edit3 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => remove(s)} aria-label="حذف السلسلة" className="rounded-lg p-2 text-[#A33B3B] hover:bg-[#FDF2F2]"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>

                {expanded === s.id && (
                  <div className="mt-4 border-t border-line pt-4">
                    <h4 className="mb-2 text-sm font-bold">دروس السلسلة بالترتيب</h4>
                    {sl.length ? (
                      <ul className="space-y-2">
                        {sl.map((link, idx) => (
                          <li key={link.content_id} className="flex items-center justify-between gap-2 rounded-lg bg-warm px-3 py-2 text-sm">
                            <span className="flex items-center gap-2"><span className="text-xs font-bold text-brand">{idx + 1}.</span>{link.content?.title ?? "درس محذوف"}</span>
                            <div className="flex items-center gap-1">
                              <button type="button" disabled={idx === 0} onClick={() => moveLesson(s.id, link.content_id, (sl[idx - 1]?.sort_order ?? 0) - 1)}
                                aria-label="تحريك للأعلى" className="rounded p-1 text-muted hover:text-brand disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                              <button type="button" disabled={idx === sl.length - 1} onClick={() => moveLesson(s.id, link.content_id, (sl[idx + 1]?.sort_order ?? 0) + 1)}
                                aria-label="تحريك للأسفل" className="rounded p-1 text-muted hover:text-brand disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                              <button type="button" onClick={() => detachLesson(s.id, link.content_id)} aria-label="إزالة الدرس" className="rounded p-1 text-[#A33B3B] hover:bg-[#FDF2F2]"><X className="h-4 w-4" /></button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-xs text-muted">لا توجد دروس مضافة بعد.</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <select value={addLesson[s.id] ?? ""} onChange={(e) => setAddLesson((p) => ({ ...p, [s.id]: e.target.value }))}
                        className="min-w-[220px] flex-1 rounded-lg border border-line px-3 py-2 text-sm">
                        <option value="">اختر درساً لإضافته…</option>
                        {available.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                      </select>
                      <button type="button" onClick={() => attachLesson(s.id)} disabled={!addLesson[s.id]}
                        className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-50">إضافة درس</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : <p className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">لا توجد سلاسل بعد.</p>}

      {form && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/45 p-4 py-8" role="dialog" aria-modal="true">
          <form onSubmit={save} className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 card-shadow">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold">{form.id ? "تعديل السلسلة" : "إضافة سلسلة"}</h3>
              <button type="button" onClick={() => setForm(null)} aria-label="إغلاق"><X className="h-5 w-5 text-muted" /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">عنوان السلسلة *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-sm font-bold">الرابط المختصر</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" placeholder="يُنشأ تلقائياً" className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm" /></div>
              <div><label className="mb-1 block text-sm font-bold">المعلم</label>
                <select value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm">
                  <option value="">بدون</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">رابط الغلاف</label>
                <input value={form.cover_url} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} dir="ltr" className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm" /></div>
              <div><label className="mb-1 block text-sm font-bold">ترتيب العرض</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
              <div className="sm:col-span-2"><label className="mb-1 block text-sm font-bold">الوصف</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
            </div>
            <div className="flex flex-wrap gap-5 border-t border-line pt-4">
              {([["is_published", "منشور"], ["is_featured", "مميز في الشريط"], ["is_selected", "مختار في الرئيسية"]] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="accent-brand h-4 w-4" /> {label}
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-bold">إلغاء</button>
              <button type="submit" className="rounded-lg bg-brand px-6 py-2 text-sm font-bold text-white">حفظ</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
