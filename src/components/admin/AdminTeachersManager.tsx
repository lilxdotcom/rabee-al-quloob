"use client";

import { Edit3, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Teacher } from "@/lib/types";
import { adminApi } from "./api";

interface Form { id?: string; name: string; bio: string; image_url: string }
const empty = (): Form => ({ name: "", bio: "", image_url: "" });

export default function AdminTeachersManager() {
  const [rows, setRows] = useState<Teacher[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setRows((await adminApi<{ data: Teacher[] }>("teachers")).data ?? []); }
    catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحميل"); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    try {
      const body = { name: form.name, bio: form.bio, image_url: form.image_url };
      if (form.id) await adminApi("teachers", { method: "PATCH", id: form.id, body });
      else await adminApi("teachers", { method: "POST", body });
      setForm(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الحفظ"); }
  }

  async function remove(row: Teacher) {
    if (!window.confirm(`حذف «${row.name}»؟`)) return;
    await adminApi("teachers", { method: "DELETE", id: row.id });
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-ink">المعلمون والمتحدثون</h2><p className="text-sm text-muted">{rows.length} اسم</p></div>
        <button type="button" onClick={() => setForm(empty())} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
          <Plus className="h-4 w-4" /> إضافة
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      <div className="rounded-xl border border-line bg-white card-shadow">
        {rows.length ? rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-3.5 last:border-0">
            <div><p className="font-bold">{r.name}</p>{r.bio && <p className="text-xs text-muted">{r.bio}</p>}</div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setForm({ id: r.id, name: r.name, bio: r.bio ?? "", image_url: r.image_url ?? "" })} aria-label="تعديل" className="rounded-lg p-2 text-brand hover:bg-brand-light"><Edit3 className="h-4 w-4" /></button>
              <button type="button" onClick={() => remove(r)} aria-label="حذف" className="rounded-lg p-2 text-[#A33B3B] hover:bg-[#FDF2F2]"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        )) : <p className="p-10 text-center text-sm text-muted">لا يوجد معلمون مضافون بعد.</p>}
      </div>

      {form && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true">
          <form onSubmit={save} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 card-shadow">
            <div className="flex justify-between"><h3 className="text-lg font-bold">{form.id ? "تعديل" : "إضافة معلم"}</h3><button type="button" onClick={() => setForm(null)}><X className="h-5 w-5 text-muted" /></button></div>
            <div><label className="mb-1 block text-sm font-bold">الاسم *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
            <div><label className="mb-1 block text-sm font-bold">نبذة</label><textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full rounded-lg border border-line px-3 py-2 text-sm" /></div>
            <div><label className="mb-1 block text-sm font-bold">رابط الصورة</label><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} dir="ltr" className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm" /></div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setForm(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-bold">إلغاء</button><button type="submit" className="rounded-lg bg-brand px-6 py-2 text-sm font-bold text-white">حفظ</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
