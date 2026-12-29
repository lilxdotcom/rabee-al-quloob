"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminApi } from "./api";

interface Settings {
  social_youtube: string;
  social_facebook: string;
  social_telegram: string;
  social_whatsapp: string;
  social_instagram: string;
  contact_email: string;
  platform_description: string;
}

const empty: Settings = {
  social_youtube: "", social_facebook: "", social_telegram: "", social_whatsapp: "",
  social_instagram: "", contact_email: "", platform_description: "",
};

export default function AdminSettingsManager() {
  const [form, setForm] = useState<Settings>(empty);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi<{ data: Record<string, string> }>("settings").then(({ data }) => {
      setForm({ ...empty, ...data });
    }).catch((e) => setError(e.message));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await adminApi("settings", { method: "PATCH", body: form });
      setStatus("تم حفظ الإعدادات بنجاح.");
    } catch (err) { setError(err instanceof Error ? err.message : "تعذّر الحفظ"); }
    finally { setBusy(false); }
  }

  const fields: { key: keyof Settings; label: string; placeholder: string; dir?: "ltr" }[] = [
    { key: "social_youtube", label: "رابط يوتيوب", placeholder: "https://www.youtube.com/@...", dir: "ltr" },
    { key: "social_facebook", label: "رابط فيسبوك", placeholder: "https://www.facebook.com/...", dir: "ltr" },
    { key: "social_telegram", label: "رابط تيليجرام", placeholder: "https://t.me/...", dir: "ltr" },
    { key: "social_whatsapp", label: "رابط واتساب", placeholder: "https://wa.me/...", dir: "ltr" },
    { key: "social_instagram", label: "رابط إنستغرام", placeholder: "https://www.instagram.com/...", dir: "ltr" },
    { key: "contact_email", label: "بريد التواصل", placeholder: "name@example.com", dir: "ltr" },
  ];

  return (
    <div className="max-w-2xl space-y-5">
      <div><h2 className="text-xl font-bold text-ink">إعدادات المنصة</h2><p className="text-sm text-muted">روابط التواصل تُترك فارغة حتى تُضاف الروابط الرسمية.</p></div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {status && <p role="status" className="rounded-lg bg-brand-light px-4 py-2.5 text-sm text-brand-deep">{status}</p>}
      <form onSubmit={save} className="space-y-4 rounded-xl border border-line bg-white p-6 card-shadow">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="mb-1.5 block text-sm font-bold">{f.label}</label>
            <input id={f.key} dir={f.dir} value={form[f.key]} placeholder={f.placeholder}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className={`w-full rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none ${f.dir === "ltr" ? "text-left" : ""}`} />
          </div>
        ))}
        <div>
          <label htmlFor="platform_description" className="mb-1.5 block text-sm font-bold">وصف المنصة في التذييل</label>
          <textarea id="platform_description" rows={3} value={form.platform_description}
            onChange={(e) => setForm({ ...form, platform_description: e.target.value })}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none" />
        </div>
        <button type="submit" disabled={busy} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          {busy ? "جارٍ الحفظ…" : "حفظ الإعدادات"}
        </button>
      </form>
    </div>
  );
}
