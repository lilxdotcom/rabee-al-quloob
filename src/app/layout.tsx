import type { Metadata, Viewport } from "next";
import "@fontsource/tajawal/300.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/tajawal/800.css";
import "@fontsource/amiri-quran/400.css";
import "./globals.css";
import { BRAND } from "@/lib/constants";
import { getSiteUrl } from "@/lib/supabase/config";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${BRAND.name} | حفظ القرآن وفهمه وتدبره والعمل به`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.quote,
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    locale: "ar_AR",
    siteName: BRAND.name,
    title: BRAND.name,
    description: BRAND.quote,
    images: [{ url: "/brand/hero-quran.webp", width: 2352, height: 1008, alt: BRAND.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.name,
    description: BRAND.quote,
    images: ["/brand/hero-quran.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND.primary,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen flex flex-col bg-warm text-ink">{children}</body>
    </html>
  );
}
