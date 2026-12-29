"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  GraduationCap,
  Home,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Bell,
  Sparkles,
  Settings,
  Star,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/constants";
import type { UserRole } from "@/lib/types";
import AdminBenefitsManager from "./AdminBenefitsManager";
import AdminContentManager from "./AdminContentManager";
import AdminHomepageManager from "./AdminHomepageManager";
import AdminNotificationsManager from "./AdminNotificationsManager";
import AdminOverview from "./AdminOverview";
import AdminSeriesManager from "./AdminSeriesManager";
import AdminSettingsManager from "./AdminSettingsManager";
import AdminTeachersManager from "./AdminTeachersManager";
import AdminUsersManager from "./AdminUsersManager";

const NAV = [
  { key: "overview", href: "/dashboard", label: "نظرة عامة", Icon: LayoutDashboard },
  { key: "content", href: "/dashboard/content", label: "إدارة المحتوى", Icon: Home },
  { key: "series", href: "/dashboard/series", label: "السلاسل", Icon: Layers },
  { key: "lessons", href: "/dashboard/lessons", label: "الدروس", Icon: GraduationCap },
  { key: "benefits", href: "/dashboard/benefits", label: "الفوائد", Icon: Sparkles },
  { key: "meetings", href: "/dashboard/meetings", label: "اللقاءات", Icon: CalendarDays },
  { key: "homepage", href: "/dashboard/homepage", label: "محتوى الرئيسية", Icon: Star },
  { key: "notifications", href: "/dashboard/notifications", label: "الإشعارات", Icon: Bell },
  { key: "teachers", href: "/dashboard/teachers", label: "المعلمون والمتحدثون", Icon: Users },
  { key: "users", href: "/dashboard/users", label: "المستخدمون", Icon: Users },
  { key: "settings", href: "/dashboard/settings", label: "الإعدادات", Icon: Settings },
] as const;

export default function AdminShell({
  section,
  role,
  name,
  email,
}: {
  section: string;
  role: UserRole;
  name: string;
  email: string;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const active = NAV.find((n) => n.key === section) ?? NAV[0];

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7F5]">
      {/* Private admin sidebar */}
      <aside className={`fixed inset-y-0 right-0 z-40 flex w-[264px] flex-col bg-[#0B5D52] text-white transition-transform lg:static lg:translate-x-0 ${menuOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between border-b border-white/15 px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <img src={BRAND.logo} alt="شعار ربيع القلوب" className="h-9 w-auto object-contain" />
            <div>
              <p className="text-sm font-bold leading-tight">{BRAND.name}</p>
              <p className="text-[11px] text-white/70">مساحة الإدارة</p>
            </div>
          </Link>
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-lg p-1.5 lg:hidden" aria-label="إغلاق القائمة">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="قائمة الإدارة" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV.map(({ key, href, label, Icon }) => (
            <Link key={key} href={href} onClick={() => setMenuOpen(false)}
              aria-current={active.key === key ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active.key === key ? "bg-white/18 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}>
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/15 p-4">
          <button type="button" onClick={logout} disabled={loggingOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10 disabled:opacity-50">
            <LogOut className="h-4 w-4" />
            {loggingOut ? "جارٍ الخروج…" : "تسجيل الخروج"}
          </button>
        </div>
      </aside>

      {menuOpen && <button type="button" className="fixed inset-0 z-30 bg-black/40 lg:hidden" aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between border-b border-line bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-brand-deep lg:hidden" aria-label="فتح القائمة">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-ink">{active.label}</h1>
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-ink">{name || "مسؤول"}</p>
            <p className="text-[11px] text-muted" dir="ltr">{email}</p>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-8">
          {active.key === "overview" && <AdminOverview />}
          {active.key === "content" && <AdminContentManager />}
          {active.key === "series" && <AdminSeriesManager />}
          {active.key === "lessons" && <AdminContentManager type="lesson" />}
          {active.key === "benefits" && <AdminBenefitsManager />}
          {active.key === "meetings" && <AdminContentManager type="meeting" />}
          {active.key === "notifications" && <AdminNotificationsManager />}
          {active.key === "homepage" && <AdminHomepageManager />}
          {active.key === "teachers" && <AdminTeachersManager />}
          {active.key === "users" && <AdminUsersManager superAdmin={role === "super_admin"} />}
          {active.key === "settings" && <AdminSettingsManager />}
        </div>
      </div>
    </div>
  );
}
