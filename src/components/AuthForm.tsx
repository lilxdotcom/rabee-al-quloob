"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { BRAND } from "@/lib/constants";
import { getBrowserSupabase } from "@/lib/supabase/client";

function errorMessage(error: unknown): string {
  const msg = error instanceof Error ? error.message : "";
  if (msg.includes("Invalid login credentials")) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  if (msg.includes("Email not confirmed")) return "يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.";
  if (msg.includes("User already registered")) return "هذا البريد الإلكتروني مسجّل مسبقاً.";
  if (msg.includes("Password should be at least")) return "كلمة المرور قصيرة جداً (6 أحرف على الأقل).";
  if (msg.includes("Unable to validate email address")) return "صيغة البريد الإلكتروني غير صحيحة.";
  if (msg.includes("rate limit") || msg.includes("429")) return "محاولات كثيرة، يرجى المحاولة بعد قليل.";
  return msg || "حدث خطأ غير متوقع، يرجى المحاولة مجدداً.";
}

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/dashboard")) {
    return "/profile";
  }
  return raw;
}

export default function AuthForm({
  mode,
  next,
  activated = false,
}: {
  mode: "login" | "register" | "forgot";
  next?: string;
  activated?: boolean;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    activated ? "تم تفعيل حسابك بنجاح. سجّل الدخول للمتابعة." : "",
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError("المنصة غير مهيأة للاتصال بعد.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const fullName = String(form.get("full_name") ?? "").trim();

    if (mode === "forgot") {
      if (!email) return setError("يرجى إدخال البريد الإلكتروني.");
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (err) return setError(errorMessage(err));
      return setSuccess("أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني إن كان مسجّلاً.");
    }

    if (!email || !password) return setError("يرجى تعبئة جميع الحقول المطلوبة.");
    if (mode === "register") {
      if (fullName.length < 2) return setError("يرجى إدخال الاسم الكامل.");
      if (password.length < 6) return setError("يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.");
      if (password !== String(form.get("confirm_password") ?? "")) {
        return setError("كلمتا المرور غير متطابقتين.");
      }
    }

    setBusy(true);
    if (mode === "login") {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (err) return setError(errorMessage(err));
      // When "remember me" is unchecked, end the browser session when the tab closes.
      if (!remember) {
        window.addEventListener("pagehide", () => { void supabase.auth.signOut(); }, { once: true });
      }
      router.push(safeNext(next ?? null));
      router.refresh();
    } else {
      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/login?activated=1")}`,
        },
      });
      setBusy(false);
      if (err) return setError(errorMessage(err));
      if (data.session) {
        router.push("/profile");
        router.refresh();
      } else {
        setSuccess("تم إنشاء الحساب بنجاح. أرسلنا إليك رسالة ترحيب تحتوي على رابط التفعيل؛ افتح الرابط لتفعيل حسابك ثم سجّل الدخول.");
      }
    }
  }

  const titles = {
    login: "تسجيل الدخول",
    register: "إنشاء حساب جديد",
    forgot: "استعادة كلمة المرور",
  };
  const subtitles = {
    login: "أهلاً بعودتك إلى ربيع القلوب",
    register: "سجّل لحفظ تقدمك في رحلتك مع القرآن الكريم",
    forgot: "أدخل بريدك الإلكتروني لنرسل لك رابط إعادة التعيين",
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-line bg-white p-7 card-shadow sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <img src={BRAND.logo} alt="شعار ربيع القلوب" className="h-14 w-auto object-contain" />
          <h1 className="mt-3 text-2xl font-extrabold text-ink">{titles[mode]}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitles[mode]}</p>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-[#F3C9C9] bg-[#FDF2F2] px-3.5 py-2.5 text-sm text-[#A33B3B]">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mb-4 rounded-lg border border-brand/25 bg-brand-light px-3.5 py-2.5 text-sm text-brand-deep">
            {success}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="full_name" className="mb-1.5 block text-sm font-bold text-ink">الاسم الكامل</label>
              <input id="full_name" name="full_name" type="text" autoComplete="name" required
                className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-ink">البريد الإلكتروني</label>
            <input id="email" name="email" type="email" dir="ltr" autoComplete="email" required
              className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
          </div>

          {mode !== "forgot" && (
            <>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-ink">كلمة المرور</label>
                <div className="relative">
                  <input id="password" name="password" type={showPassword ? "text" : "password"} dir="ltr"
                    autoComplete={mode === "login" ? "current-password" : "new-password"} required
                    className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 pl-10 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-brand">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {mode === "register" && (
                <div>
                  <label htmlFor="confirm_password" className="mb-1.5 block text-sm font-bold text-ink">تأكيد كلمة المرور</label>
                  <input id="confirm_password" name="confirm_password" type={showPassword ? "text" : "password"} dir="ltr"
                    autoComplete="new-password" required
                    className="w-full rounded-lg border border-line bg-warm px-3.5 py-2.5 text-left text-sm focus:border-brand focus:bg-white focus:outline-none" />
                </div>
              )}
            </>
          )}

          {mode === "login" && (
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-brand h-4 w-4" />
              البقاء مسجّلاً على هذا المتصفح
            </label>
          )}

          <button type="submit" disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 text-sm font-bold text-white transition hover:bg-brand-deep disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "دخول" : mode === "register" ? "إنشاء الحساب" : "إرسال الرابط"}
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5 text-center text-sm">
          {mode === "login" && (
            <>
              <Link href="/forgot-password" className="font-medium text-brand hover:underline">نسيت كلمة المرور؟</Link>
              <p className="text-muted">ليس لديك حساب؟ <Link href="/register" className="font-bold text-brand hover:underline">إنشاء حساب</Link></p>
            </>
          )}
          {mode === "register" && (
            <p className="text-muted">لديك حساب بالفعل؟ <Link href="/login" className="font-bold text-brand hover:underline">تسجيل الدخول</Link></p>
          )}
          {mode === "forgot" && (
            <Link href="/login" className="font-bold text-brand hover:underline">العودة إلى تسجيل الدخول</Link>
          )}
        </div>
      </div>
    </div>
  );
}
