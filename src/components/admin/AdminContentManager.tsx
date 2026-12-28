"use client";

import { Check, Edit3, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CATEGORY_LABELS, CATEGORY_PLURAL } from "@/lib/constants";
import type { ContentItem, ContentType, Teacher } from "@/lib/types";
import { extractYouTubeId } from "@/lib/youtube";
import { adminApi } from "./api";

type Row = ContentItem & { teacher?: { id: string; name: string } | null };

interface FormState {
  id?: string;
  title: string;
  slug: string;
  description: string;
  summary: string;
  benefits_text: string;
  thumbnail_url: string;
  youtube_url: string;
  content_type: ContentType;
  teacher_id: string;
  meeting_date: string;
  duration_seconds: string;
  is_published: boolean;
  is_featured: boolean;
  is_selected: boolean;
  sort_order: string;
}

const emptyForm = (type?: ContentType): FormState => ({
  title: "",
  slug: "",
  description: "",
  summary: "",
  benefits_text: "",
  thumbnail_url: "",
  youtube_url: "",
  content_type: type ?? "lesson",
  teacher_id: "",
  meeting_date: "",
  duration_seconds: "",
  is_published: false,
  is_featured: false,
  is_selected: false,
  sort_order: "0",
});

function toForm(row: Row): FormState {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description ?? "",
    summary: row.summary ?? "",
    benefits_text: (row.benefits ?? []).join("\n"),
    thumbnail_url: row.thumbnail_url ?? "",
    youtube_url: row.youtube_url ?? "",
    content_type: row.content_type,
    teacher_id: row.teacher_id ?? "",
    meeting_date: row.meeting_date ? row.meeting_date.slice(0, 10) : "",
    duration_seconds: row.duration_seconds ? String(row.duration_seconds) : "",
    is_published: row.is_published,
    is_featured: row.is_featured,
    is_selected: row.is_selected,
    sort_order: String(row.sort_order ?? 0),
  };
}

export default function AdminContentManager({ type }: { type?: ContentType }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [filter, setFilter] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = type ? `type=${type}` : "";
      const [contentRes, teacherRes] = await Promise.all([
        adminApi<{ data: Row[] }>("content", { query }),
        adminApi<{ data: Teacher[] }>("teachers"),
      ]);
      setRows(contentRes.data ?? []);
      setTeachers(teacherRes.data ?? []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذّر تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => { void load(); }, [load]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError("");
    setStatus("");
    const slug = form.slug.trim() || `item-${Date.now().toString(36)}`;
    if (!/^[a-z0-9-]+$/.test(slug)) return setError("الرابط المختصر يجب أن يحتوي أحرفاً لاتينية صغيرة وأرقاماً وشرطات فقط.");
    if (form.youtube_url.trim() && !extractYouTubeId(form.youtube_url)) {
      return setError("رابط يوتيوب غير صالح.");
    }
    const payload = {
      title: form.title,
      slug,
      description: form.description,
      summary: form.summary,
      benefits: form.benefits_text.split("\n").map((s) => s.trim()).filter(Boolean),
      thumbnail_url: form.thumbnail_url,
      youtube_url: form.youtube_url,
      content_type: form.content_type,
      teacher_id: form.teacher_id || null,
      meeting_date: form.meeting_date ? new Date(form.meeting_date).toISOString() : null,
      duration_seconds: form.duration_seconds ? Number(form.duration_seconds) : null,
      is_published: form.is_published,
      is_featured: form.is_featured,
      is_selected: form.is_selected,
      sort_order: Number(form.sort_order) || 0,
    };
    try {
      if (form.id) await adminApi("content", { method: "PATCH", id: form.id, body: payload });
      else await adminApi("content", { method: "POST", body: payload });
      setStatus("تم حفظ المحتوى بنجاح.");
      setForm(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر الحفظ");
    }
  }

  async function toggle(row: Row, key: "is_published" | "is_featured" | "is_selected") {
    try {
      await adminApi("content", { method: "PATCH", id: row.id, body: { [key]: !row[key] } });
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [key]: !r[key] } : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر التحديث");
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`هل أنت متأكد من حذف «${row.title}»؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      await adminApi("content", { method: "DELETE", id: row.id });
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setStatus("تم حذف المحتوى.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر الحذف");
    }
  }

  async function uploadThumbnail(file: File) {
    if (!form) return;
    setUploading(true);
    setError("");
    try {
      const { getBrowserSupabase } = await import("@/lib/supabase/client");
      const supabase = getBrowserSupabase();
      if (!supabase) throw new Error("الخدمة غير مهيأة");
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("content-thumbnails").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (upErr) throw new Error("تعذّر رفع الصورة. تأكد من وجود مساحة التخزين أو استخدم رابط صورة.");
      const { data: pub } = supabase.storage.from("content-thumbnails").getPublicUrl(path);
      update("thumbnail_url", pub.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر رفع الصورة");
    } finally {
      setUploading(false);
    }
  }

  const visible = rows.filter((r) =>
    !filter || `${r.title} ${r.slug} ${r.teacher?.name ?? ""}`.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink">{type ? CATEGORY_PLURAL[type] : "إدارة المحتوى"}</h2>
          <p className="text-sm text-muted">{rows.length} عنصر</p>
        </div>
        <button type="button" onClick={() => setForm(emptyForm(type))}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
          <Plus className="h-4 w-4" />
          إضافة محتوى
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {status && <p role="status" className="rounded-lg bg-brand-light px-4 py-2.5 text-sm text-brand-deep">{status}</p>}

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="بحث بالعنوان أو الرابط..."
          className="w-full rounded-lg border border-line bg-white py-2.5 pr-10 pl-3 text-sm focus:border-brand focus:outline-none" />
      </div>

      {loading ? (
        <div className="skeleton h-60 rounded-xl" />
      ) : visible.length ? (
        <div className="overflow-x-auto rounded-xl border border-line bg-white card-shadow">
          <table className="w-full min-w-[820px] text-right text-sm">
            <thead className="border-b border-line bg-warm text-xs text-muted">
              <tr>
                <th className="px-4 py-3">العنوان</th>
                <th className="px-3 py-3">النوع</th>
                <th className="px-3 py-3">المعلم</th>
                <th className="px-3 py-3">منشور</th>
                <th className="px-3 py-3">مميز</th>
                <th className="px-3 py-3">مختار</th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink">{r.title}</p>
                    <p className="text-[11px] text-muted" dir="ltr">{r.slug}</p>
                  </td>
                  <td className="px-3 py-3 text-muted">{CATEGORY_LABELS[r.content_type]}</td>
                  <td className="px-3 py-3 text-muted">{r.teacher?.name ?? "—"}</td>
                  {([["is_published", "نشر"], ["is_featured", "مميز"], ["is_selected", "مختار"]] as const).map(([key, label]) => (
                    <td key={key} className="px-3 py-3">
                      <button type="button" onClick={() => toggle(r, key)} aria-label={`${label}: ${r[key] ? "مفعّل" : "غير مفعّل"}`}
                        title={label}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${r[key] ? "border-brand bg-brand text-white" : "border-line bg-warm text-muted hover:border-brand"}`}>
                        <Check className="h-4 w-4" />
                      </button>
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => setForm(toForm(r))} aria-label="تعديل" className="rounded-lg p-2 text-brand hover:bg-brand-light">
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => remove(r)} aria-label="حذف" className="rounded-lg p-2 text-[#A33B3B] hover:bg-[#FDF2F2]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">لا يوجد محتوى بعد.</p>
      )}

      {form && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/45 p-4 py-8" role="dialog" aria-modal="true" aria-label="نموذج المحتوى">
          <form onSubmit={save} className="w-full max-w-3xl space-y-4 rounded-2xl bg-white p-6 card-shadow">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="text-lg font-bold text-ink">{form.id ? "تعديل المحتوى" : "إضافة محتوى جديد"}</h3>
              <button type="button" onClick={() => setForm(null)} aria-label="إغلاق" className="rounded-lg p-1.5 text-muted hover:bg-warm"><X className="h-5 w-5" /></button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold">العنوان *</label>
                <input value={form.title} onChange={(e) => update("title", e.target.value)} required
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">الرابط المختصر (Slug)</label>
                <input value={form.slug} onChange={(e) => update("slug", e.target.value)} dir="ltr" placeholder="يُنشأ تلقائياً إذا تُرك فارغاً"
                  className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm focus:border-brand focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">القسم *</label>
                <select value={form.content_type} onChange={(e) => update("content_type", e.target.value as ContentType)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none">
                  <option value="lesson">درس</option>
                  <option value="lecture">محاضرة</option>
                  <option value="meeting">لقاء</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">المعلم / المتحدث</label>
                <select value={form.teacher_id} onChange={(e) => update("teacher_id", e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none">
                  <option value="">بدون</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">ترتيب العرض</label>
                <input type="number" value={form.sort_order} onChange={(e) => update("sort_order", e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold">رابط يوتيوب</label>
                <input value={form.youtube_url} onChange={(e) => update("youtube_url", e.target.value)} dir="ltr"
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm focus:border-brand focus:outline-none" />
                {form.youtube_url && !extractYouTubeId(form.youtube_url) && (
                  <p className="mt-1 text-xs text-[#A33B3B]">الرابط غير صالح؛ استخدم رابط فيديو يوتيوب صحيحاً.</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">رابط الصورة المصغّرة</label>
                <input value={form.thumbnail_url} onChange={(e) => update("thumbnail_url", e.target.value)} dir="ltr"
                  placeholder="https://..."
                  className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm focus:border-brand focus:outline-none" />
              </div>
              <div className="flex items-end">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand/30 bg-brand-light px-3 py-2 text-sm font-bold text-brand-deep">
                  <Upload className="h-4 w-4" />
                  {uploading ? "جارٍ الرفع…" : "رفع صورة"}
                  <input type="file" accept="image/*" className="hidden" disabled={uploading}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadThumbnail(f); }} />
                </label>
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">تاريخ اللقاء (اختياري)</label>
                <input type="date" value={form.meeting_date} onChange={(e) => update("meeting_date", e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">المدة بالثواني (اختياري)</label>
                <input type="number" min="1" value={form.duration_seconds} onChange={(e) => update("duration_seconds", e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold">وصف قصير</label>
                <textarea rows={2} value={form.description} onChange={(e) => update("description", e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold">مختصر المحتوى</label>
                <textarea rows={3} value={form.summary} onChange={(e) => update("summary", e.target.value)}
                  placeholder="يُكتب بواسطة محرّر محتوى مخوّل، ولا يُنشأ تلقائياً"
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold">الفوائد (فائدة في كل سطر)</label>
                <textarea rows={3} value={form.benefits_text} onChange={(e) => update("benefits_text", e.target.value)}
                  placeholder="أضف كل فائدة في سطر مستقل"
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand focus:outline-none" />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 border-t border-line pt-4">
              {([["is_published", "منشور"], ["is_featured", "مميز في الشريط"], ["is_selected", "مختار في الرئيسية"]] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={form[key]} onChange={(e) => update(key, e.target.checked)} className="accent-brand h-4 w-4" />
                  {label}
                </label>
              ))}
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
