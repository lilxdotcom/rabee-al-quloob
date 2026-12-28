"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { BRAND } from "@/lib/constants";
import { getBrowserSupabase } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    // Supabase recovery links deliver tokens in the URL hash; the SDK exchanges them on init.
    const { data } = supabase.auth.onAuthStateChange((event: string) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    supabase.auth.getSession().then(({ data: sessionData }: { data: { session: unknown } }) => {
      if (sessionData.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const supabase = getBrowserSupabase();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 6) return setError("يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.");
    if (password !== String(form.get("confirm") ?? "")) return setError("كلمتا المرور غير متطابقتين.");
    if (!supabase) return setError("الخدمة غير مهيأة.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError("تعذّر تحديث كلمة المرور. قد يكون الرابط منتهياً، يرجى طلب رابط جديد.");
    setSuccess("تم تحديث كلمة المرور بنجاح.");
    setTimeout(() => router.push("/profile"), 1500);
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-line bg-white p-7 card-shadow sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <img src={BRAND.logo} alt="شعار ربيع القلوب" className="h-14 w-auto" />
          <h1 className="mt-3 text-2xl font-extrabold">تعيين كلمة مرور جديدة</h1>
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg bg-[#FDF2F2] px-3.5 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
        {success && <p role="status" className="mb-4 rounded-lg bg-brand-light px-3.5 py-2.5 text-sm text-brand-deep">{success}</p>}
        {!ready && !success ? (
          <p className="text-center text-sm text-muted">
            يرجى فتح رابط إعادة التعيين المرسل إلى بريدك الإلكتروني، أو{" "}
            <Link href="/forgot-password" className="font-bold text-brand hover:underline">طلب رابط جديد</Link>.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-bold">كلمة المرور الجديدة</label>
              <div className="relative">
                <input id="password" name="password" type={show ? "text" : "password"} dir="ltr" required
                  className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 pl-10 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label="إظهار كلمة المرور"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="confirm" className="mb-1.5 block text-sm font-bold">تأكيد كلمة المرور</label>
              <input id="confirm" name="confirm" type={show ? "text" : "password"} dir="ltr" required
                className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
            </div>
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
              حفظ كلمة المرور
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
