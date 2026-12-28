"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function ProfileSettingsForm({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: name }),
      });
      const data = await res.json();
      if (!res.ok) setStatus({ ok: false, msg: data.error ?? "تعذّر الحفظ" });
      else {
        setStatus({ ok: true, msg: "تم حفظ التغييرات بنجاح." });
        router.refresh();
      }
    } catch {
      setStatus({ ok: false, msg: "تعذّر الاتصال، يرجى المحاولة مرة أخرى." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <label htmlFor="profile-name" className="mb-1.5 block text-sm font-bold text-ink">الاسم الكامل</label>
        <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2}
          className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none" />
      </div>
      <div>
        <label htmlFor="profile-email" className="mb-1.5 block text-sm font-bold text-ink">البريد الإلكتروني</label>
        <input id="profile-email" value={email} disabled dir="ltr"
          className="w-full rounded-lg border border-line bg-[#F2F5F3] px-3.5 py-2.5 text-left text-sm text-muted" />
      </div>
      {status && (
        <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? "bg-brand-light text-brand-deep" : "bg-[#FDF2F2] text-[#A33B3B]"}`}>
          {status.msg}
        </p>
      )}
      <button type="submit" disabled={busy}
        className="rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
        {busy ? "جارٍ الحفظ…" : "حفظ التغييرات"}
      </button>
    </form>
  );
}
