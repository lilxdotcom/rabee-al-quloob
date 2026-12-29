import Link from "next/link";
import { Mail } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getSettings } from "@/lib/queries";
import SocialIcon, { type SocialPlatform } from "./SocialIcon";

function cleanUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default async function Footer() {
  const settings = await getSettings();
  const socials = ([
    { key: "social_youtube", label: "يوتيوب", platform: "youtube" as const, href: cleanUrl(settings.social_youtube) },
    { key: "social_facebook", label: "فيسبوك", platform: "facebook" as const, href: cleanUrl(settings.social_facebook) },
    { key: "social_telegram", label: "تيليجرام", platform: "telegram" as const, href: cleanUrl(settings.social_telegram) },
    { key: "social_whatsapp", label: "واتساب", platform: "whatsapp" as const, href: cleanUrl(settings.social_whatsapp) },
    { key: "social_instagram", label: "إنستغرام", platform: "instagram" as const, href: cleanUrl(settings.social_instagram) },
  ] satisfies { key: string; label: string; platform: SocialPlatform; href: string | null }[]).filter((s) => s.href);

  return (
    <footer className="w-full bg-brand text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3" aria-label={BRAND.name}>
              <img src={BRAND.logo} alt="شعار منصة ربيع القلوب" className="h-12 w-auto object-contain" />
              <span className="text-xl font-bold">{BRAND.name}</span>
            </Link>
            <p className="max-w-sm text-sm leading-7 text-white/85">{settings.platform_description}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold">رسالة المنصة</h2>
            <p className="max-w-md text-[15px] leading-8 text-white/95">
              “{BRAND.quote}”
            </p>
            {settings.contact_email && (
              <a
                href={`mailto:${settings.contact_email}`}
                className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-white"
              >
                <Mail className="h-4 w-4" />
                {settings.contact_email}
              </a>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-bold">روابط المنصة</h2>
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link href="/series" className="inline-block rounded-lg border border-white/25 px-3 py-1.5 text-sm hover:bg-white/10">السلاسل</Link>
              </li>
              <li>
                <Link href="/lessons" className="inline-block rounded-lg border border-white/25 px-3 py-1.5 text-sm hover:bg-white/10">الدروس</Link>
              </li>
              <li>
                <Link href="/benefits" className="inline-block rounded-lg border border-white/25 px-3 py-1.5 text-sm hover:bg-white/10">الفوائد</Link>
              </li>
              <li>
                <Link href="/meetings" className="inline-block rounded-lg border border-white/25 px-3 py-1.5 text-sm hover:bg-white/10">اللقاءات</Link>
              </li>
            </ul>
            {socials.length > 0 && (
              <div className="flex items-center gap-2 pt-1">
                {socials.map(({ key, label, platform, href }) => (
                  <a
                    key={key}
                    href={href ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="rounded-lg border border-white/25 p-2.5 transition-colors hover:bg-white hover:text-brand-deep"
                  >
                    <SocialIcon platform={platform} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/20 pt-6 text-xs text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {BRAND.name}. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white hover:underline">سياسة الخصوصية</Link>
            <Link href="/terms" className="hover:text-white hover:underline">شروط الاستخدام</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
