import Link from "next/link";
import { Calendar, Clock, Play } from "lucide-react";
import type { HomeCardItem } from "@/lib/types";
import { formatDuration } from "@/lib/youtube";

function formatDateAr(value: string | null): string {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("ar", { day: "numeric", month: "long", year: "numeric" }).format(
      new Date(value),
    );
  } catch {
    return "";
  }
}

export default function ContentCard({
  item,
  compact = false,
}: {
  item: HomeCardItem;
  compact?: boolean;
}) {
  const duration = formatDuration(item.duration);

  return (
    <Link
      href={item.href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white card-shadow card-shadow-hover transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-brand-light">
        {item.image ? (
          <img
            src={item.image}
            alt={`صورة غلاف ${item.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand to-brand-deep">
            <img src="/brand/logo-white.webp" alt="" className="h-14 w-auto opacity-80" />
          </div>
        )}
        <span className={`absolute right-2 top-2 rounded-md bg-brand/95 font-bold text-white backdrop-blur-sm sm:right-3 sm:top-3 ${compact ? "px-1.5 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[11px]" : "px-2.5 py-1 text-[11px]"}`}>
          {item.category}
        </span>
        {item.kind === "content" && (
          <span className={`absolute bottom-2 left-2 grid place-items-center rounded-full bg-white/95 text-brand shadow-sm transition-transform group-hover:scale-105 sm:bottom-3 sm:left-3 ${compact ? "h-7 w-7 sm:h-9 sm:w-9" : "h-9 w-9"}`}>
            <Play className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
          </span>
        )}
        {duration && (
          <span className={`absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 font-medium text-white sm:bottom-3 sm:right-3 ${compact ? "px-1.5 py-0.5 text-[9px] sm:px-2 sm:text-[11px]" : "px-2 py-0.5 text-[11px]"}`}>
            <Clock className="h-3 w-3" />
            {duration}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-1.5 ${compact ? "p-2.5 sm:p-3.5" : "p-4"}`}>
        <h3 className={`font-bold leading-snug text-ink group-hover:text-brand-deep ${compact ? "line-clamp-2 text-[11px] sm:text-[14px]" : "line-clamp-2 text-base"}`}>
          {item.title}
        </h3>
        {!compact && item.description && (
          <p className="line-clamp-2 text-[13px] leading-6 text-muted">{item.description}</p>
        )}
        <div className={`mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-muted ${compact ? "text-[10px] sm:text-xs" : "text-xs"}`}>
          {item.teacher && <span>{item.teacher}</span>}
          {item.meetingDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateAr(item.meetingDate)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
