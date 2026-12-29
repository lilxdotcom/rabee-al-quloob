"use client";

import { Bell, Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { NotificationItem } from "@/lib/types";
import { adminApi } from "./api";

export default function AdminNotificationsManager() {
  const [rows, setRows] = useState<NotificationItem[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      setRows((await adminApi<{ data: NotificationItem[] }>("notifications")).data ?? []);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحميل"); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await adminApi("notifications", {
        method: "POST",
        body: { title, body, link_url: linkUrl },
      });
      setTitle("");
      setBody("");
      setLinkUrl("");
      setStatus("تم إرسال الإشعار إلى جميع المستخدمين.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الإرسال"); }
    finally { setBusy(false); }
  }

  async function toggle(row: NotificationItem) {
    await adminApi("notifications", { method: "PATCH", id: row.id, body: { is_active: !row.is_active } });
    await load();
  }

  async function remove(row: NotificationItem) {
    if (!window.confirm(`حذف الإشعار «${row.title}»؟`)) return;
    await adminApi("notifications", { method: "DELETE", id: row.id });
    await load();
  }

  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <form onSubmit={send} className="space-y-4 self-start rounded-xl border border-line bg-white p-5 card-shadow">
        <div className="flex items-center gap-2 text-brand-deep">
          <Bell className="h-5 w-5" />
          <h2 className="text-lg font-bold">إرسال إشعار عام</h2>
        </div>
        <p className="text-xs leading-6 text-muted">يصل الإشعار إلى جميع المستخدمين، ويظهر في صفحة الإشعارات وشريط التنقل والصفحة الرئيسية.</p>
        <div>
          <label className="mb-1 block text-sm font-bold">عنوان الإشعار *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200}
            placeholder="مثال: لقاء مباشر غداً بعد المغرب"
            className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-bold">نص الإشعار *</label>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={4} maxLength={2000}
            placeholder="اكتب تفاصيل التنبيه أو التذكير..."
            className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-bold">رابط اختياري (داخلي)</label>
          <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} dir="ltr"
            placeholder="/meetings أو /watch/..."
            className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm" />
        </div>
        {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-3 py-2 text-sm text-[#A33B3B]">{error}</p>}
        {status && <p role="status" className="rounded-lg bg-brand-light px-3 py-2 text-sm text-brand-deep">{status}</p>}
        <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <Send className="h-4 w-4" />
          {busy ? "جارٍ الإرسال…" : "إرسال الإشعار"}
        </button>
      </form>

      <section className="rounded-xl border border-line bg-white p-5 card-shadow">
        <h2 className="mb-4 text-lg font-bold text-ink">الإشعارات المرسلة ({rows.length})</h2>
        {rows.length ? (
          <div className="space-y-3">
            {rows.map((r) => (
              <div key={r.id} className="rounded-lg border border-line bg-warm p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-ink">{r.title}</h3>
                    <p className="mt-1 text-sm leading-7 text-muted">{r.body}</p>
                    <p className="mt-2 text-[11px] text-muted">
                      {new Intl.DateTimeFormat("ar", { dateStyle: "short", timeStyle: "short" }).format(new Date(r.created_at))}
                      {r.link_url && <span className="mr-3" dir="ltr">{r.link_url}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => toggle(r)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${r.is_active ? "border-brand bg-brand text-white" : "border-line bg-white text-muted"}`}>
                      {r.is_active ? "نشط" : "مؤرشف"}
                    </button>
                    <button type="button" onClick={() => remove(r)} aria-label="حذف الإشعار" className="rounded-lg p-2 text-[#A33B3B] hover:bg-[#FDF2F2]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-muted">لم تُرسل أي إشعارات بعد.</p>
        )}
      </section>
    </div>
  );
}
