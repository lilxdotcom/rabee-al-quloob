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
        <span className="absolute right-3 top-3 rounded-md bg-brand/95 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
          {item.category}
        </span>
        {item.kind === "content" && (
          <span className="absolute bottom-3 left-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-brand shadow-sm transition-transform group-hover:scale-105">
            <Play className="h-4 w-4 fill-current" />
          </span>
        )}
        {duration && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
            <Clock className="h-3 w-3" />
            {duration}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className={`font-bold leading-snug text-ink group-hover:text-brand-deep ${compact ? "line-clamp-2 text-[15px]" : "line-clamp-2 text-base"}`}>
          {item.title}
        </h3>
        {!compact && item.description && (
          <p className="line-clamp-2 text-[13px] leading-6 text-muted">{item.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted">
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
