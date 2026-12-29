import type { Metadata } from "next";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminShell from "@/components/admin/AdminShell";
import { getAuthContext } from "@/lib/auth";
import { BRAND } from "@/lib/constants";

// Administrative routes must never be indexed or followed.
export const metadata: Metadata = {
  title: "مساحة الإدارة",
  description: "",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

const VALID_SECTIONS = new Set([
  "", "content", "series", "lessons", "benefits", "lectures", "meetings", "homepage", "notifications", "teachers", "users", "settings",
]);

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ segments?: string[] }>;
}) {
  const { segments } = await params;
  const section = segments?.[0] ?? "";

  // Every administrative page independently verifies server-side authorization.
  const ctx = await getAuthContext();
  if (!ctx) return <AdminLogin />;
  if (!ctx.admin) return <AdminLogin denied />;
  if (!VALID_SECTIONS.has(section) || (segments?.length ?? 0) > 1) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F5] px-4 text-center">
        <img src={BRAND.logo} alt="شعار ربيع القلوب" className="h-12 w-auto" />
        <h1 className="mt-4 text-xl font-bold text-ink">الصفحة غير موجودة</h1>
      </div>
    );
  }

  return <AdminShell section={section} role={ctx.role} name={ctx.fullName} email={ctx.user.email ?? ""} />;
}
