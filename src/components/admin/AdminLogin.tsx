"use client";

import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BRAND } from "@/lib/constants";
import { getBrowserSupabase } from "@/lib/supabase/client";

export default function AdminLogin({ denied = false }: { denied?: boolean }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    denied ? "هذه المساحة مخصصة للحسابات المصرّح لها فقط." : "",
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const supabase = getBrowserSupabase();
    if (!supabase) return setError("الخدمة غير مهيأة للاتصال.");
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email || !password) return setError("يرجى إدخال البريد الإلكتروني وكلمة المرور.");

    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setBusy(false);
      return setError(
        signInError.message.includes("Invalid login credentials")
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
          : "تعذّر تسجيل الدخول، يرجى المحاولة مجدداً.",
      );
    }

    // UX check only — the server independently verifies the role before rendering any admin UI.
    const { data: role } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "")
      .maybeSingle();
    if (role?.role !== "admin" && role?.role !== "super_admin") {
      await supabase.auth.signOut();
      setBusy(false);
      return setError("هذا الحساب لا يملك صلاحية الوصول إلى هذه المساحة.");
    }
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7F5] px-4 py-12">
      <div className="w-full max-w-[420px] rounded-2xl border border-line bg-white p-8 card-shadow">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white">
            <Lock className="h-6 w-6" />
          </div>
          <img src={BRAND.logo} alt="شعار منصة ربيع القلوب" className="mt-4 h-11 w-auto object-contain" />
          <h1 className="mt-2 text-xl font-extrabold text-ink">الدخول إلى مساحة الإدارة</h1>
          <p className="mt-1 text-xs text-muted">{BRAND.name}</p>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-[#F3C9C9] bg-[#FDF2F2] px-3.5 py-2.5 text-sm text-[#A33B3B]">
            {error}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-bold text-ink">البريد الإلكتروني</label>
            <input id="admin-email" name="email" type="email" dir="ltr" autoComplete="username" required
              className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-bold text-ink">كلمة المرور</label>
            <div className="relative">
              <input id="admin-password" name="password" type={show ? "text" : "password"} dir="ltr" autoComplete="current-password" required
                className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 pl-10 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-brand">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
}
