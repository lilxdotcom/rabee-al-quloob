import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-extrabold text-brand">404</p>
      <h1 className="mt-3 text-xl font-bold text-ink">الصفحة غير موجودة</h1>
      <p className="mt-2 text-sm leading-7 text-muted">لم نعثر على الصفحة المطلوبة، ربما تم نقلها أو لم تُنشر بعد.</p>
      <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-deep">
        <ArrowRight className="h-4 w-4" />
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}
