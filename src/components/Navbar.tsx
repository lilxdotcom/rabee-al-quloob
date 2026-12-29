"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, LogOut, Menu, Search, User, X } from "lucide-react";
import type { User as AuthUser } from "@supabase/supabase-js";
import { BRAND, NAV_LINKS } from "@/lib/constants";
import { getBrowserSupabase } from "@/lib/supabase/client";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const isHome = pathname === "/";
  const transparent = isHome && !scrolledPastHero;

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerWidth >= 768 ? 160 : 90;
      setScrolledPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let active = true;
    supabase.auth.getUser().then(({ data }: { data: { user: AuthUser | null } }) => {
      if (active) {
        setUser(data.user);
        setAuthReady(true);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event: string, session: { user: AuthUser } | null) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  async function handleLogout() {
    const supabase = getBrowserSupabase();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setAccountOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header
      className={`w-full text-white top-0 z-50 transition-colors duration-300 ${
        isHome ? "fixed" : "sticky"
      } ${
        transparent
          ? "bg-transparent shadow-none"
          : "bg-brand shadow-[0_1px_0_rgba(255,255,255,0.12)]"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Logo on the far right in RTL */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 focus-visible:rounded-md" aria-label={`${BRAND.name} — الصفحة الرئيسية`}>
          <img
            src={BRAND.logo}
            alt="شعار منصة ربيع القلوب"
            width={42}
            height={34}
            className="h-[38px] w-auto object-contain"
          />
          <span className={`text-[17px] font-bold tracking-tight ${isHome && transparent ? "hidden" : "hidden sm:inline"}`}>
            {BRAND.name}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`relative rounded-lg px-4 py-2 text-[15px] font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-white/15 text-white"
                  : "text-white/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full bg-white" />
              )}
            </Link>
          ))}
          <Link
            href="/search"
            aria-label="البحث في المحتوى"
            className={`mr-1 rounded-lg p-2.5 transition-colors ${
              pathname === "/search" ? "bg-white/15" : "hover:bg-white/10"
            }`}
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
        </nav>

        {/* Auth action */}
        <div className="hidden items-center gap-2 md:flex">
          <NotificationBell />
          {!authReady ? (
            <span className="block h-9 w-28 rounded-lg bg-white/10" aria-hidden />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-label="القائمة الشخصية"
                className="flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">حسابي</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </button>
              {accountOpen && (
                <div className="absolute left-0 top-[calc(100%+8px)] w-48 rounded-xl border border-line bg-white py-1.5 text-ink card-shadow">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-brand-light"
                  >
                    <User className="h-4 w-4 text-brand" />
                    لوحة تعلمي وملفي
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#A33B3B] hover:bg-[#FDF2F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg border border-white/60 bg-white/10 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-deep"
            >
              تسجيل الدخول
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 md:hidden">
          <NotificationBell />
          <Link href="/search" aria-label="البحث" className="rounded-lg p-2.5 hover:bg-white/10">
            <Search className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2.5 hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="التنقل على الجوال" className="border-t border-white/15 bg-brand-deep px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-lg px-4 py-3 text-[15px] font-medium ${
                  isActive(link.href) ? "bg-white/15 text-white" : "text-white/90 hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-white/15" />
            {user ? (
              <>
                <Link href="/profile" className="rounded-lg px-4 py-3 text-[15px] font-medium hover:bg-white/10">
                  لوحة تعلمي وملفي
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-4 py-3 text-right text-[15px] font-medium hover:bg-white/10"
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-white/50 bg-white/10 px-4 py-3 text-center text-[15px] font-bold"
              >
                تسجيل الدخول
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
