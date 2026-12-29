import { getSettings } from "@/lib/queries";
import SocialIcon, { type SocialPlatform } from "./SocialIcon";

function cleanUrl(value: string): string | null {
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const PLATFORMS: { key: "social_facebook" | "social_youtube" | "social_telegram" | "social_whatsapp" | "social_instagram"; label: string; platform: SocialPlatform }[] = [
  { key: "social_facebook", label: "فيسبوك", platform: "facebook" },
  { key: "social_youtube", label: "يوتيوب", platform: "youtube" },
  { key: "social_telegram", label: "تيليجرام", platform: "telegram" },
  { key: "social_whatsapp", label: "واتساب", platform: "whatsapp" },
  { key: "social_instagram", label: "إنستغرام", platform: "instagram" },
];

export default async function SocialLinksBar() {
  const settings = await getSettings();
  return (
    <div className="w-full bg-warm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-5 px-4 py-3 sm:gap-7 sm:py-3.5">
        {PLATFORMS.map(({ key, label, platform }) => {
          const href = cleanUrl(settings[key]);
          const icon = <SocialIcon platform={platform} className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />;
          return href ? (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="text-brand transition-opacity hover:opacity-65"
            >
              {icon}
            </a>
          ) : (
            <span
              key={key}
              aria-label={label}
              title={`${label} — لم يُضبط الرابط بعد`}
              className="text-brand/35"
            >
              {icon}
            </span>
          );
        })}
      </div>
    </div>
  );
}
