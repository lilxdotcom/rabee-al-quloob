import type { ContentType, PlatformSettings } from "./types";

export type BenefitCategory = "verse" | "hadith";

export const BRAND = {
  name: "منصة ربيع القلوب",
  primary: "#0F8472",
  quote: "نصل بقلوب الشباب إلى كتاب ربهم حفظاً وفهماً وتدبراً وعملاً.",
  verse: "إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ",
  verseReference: "سورة الإسراء، الآية 9",
  logo: "/brand/logo-white.webp",
  logoPng: "/brand/logo-white.png",
  hero: "/brand/hero-quran.webp",
  heroFallback: "/brand/hero-quran.jpg",
} as const;

export const CATEGORY_LABELS: Record<ContentType, string> = {
  lesson: "درس",
  lecture: "محاضرة",
  meeting: "لقاء",
};

export const CATEGORY_PLURAL: Record<ContentType, string> = {
  lesson: "الدروس",
  lecture: "المحاضرات",
  meeting: "اللقاءات",
};

export const CATEGORY_ROUTES: Record<ContentType, string> = {
  lesson: "/lessons",
  lecture: "/lectures",
  meeting: "/meetings",
};

export const NAV_LINKS = [
  { href: "/series", label: "السلاسل" },
  { href: "/lessons", label: "الدروس" },
  { href: "/benefits", label: "الفوائد" },
  { href: "/meetings", label: "اللقاءات" },
] as const;

export const DEFAULT_SETTINGS: PlatformSettings = {
  social_youtube: "",
  social_facebook: "",
  social_telegram: "",
  social_whatsapp: "",
  social_instagram: "",
  contact_email: "",
  platform_description: BRAND.quote,
};

export const COMPLETION_THRESHOLD = 0.9;
