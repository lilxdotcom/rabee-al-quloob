"use client";

import { Bell, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NotificationItem } from "@/lib/types";

export default function NotificationBanner({
  notification,
  authenticated,
}: {
  notification: NotificationItem;
  authenticated: boolean;
}) {
  const [visible, setVisible] = useState(true);
  const [dismissing, setDismissing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authenticated) {
      try {
        if (sessionStorage.getItem(`seen_notification_${notification.id}`)) setVisible(false);
      } catch { /* ignore */ }
    }
  }, [authenticated, notification.id]);

  useEffect(() => {
    if (!visible) return;
    const el = ref.current;
    if (!el) return;

    function dismiss() {
      if (dismissing) return;
      setDismissing(true);
      setVisible(false);
      if (authenticated) {
        fetch("/api/notifications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notification_id: notification.id, action: "seen_banner" }),
          keepalive: true,
        }).catch(() => {});
      } else {
        try { sessionStorage.setItem(`seen_notification_${notification.id}`, "1"); } catch { /* ignore */ }
      }
    }

    // Dismiss once the banner has been scrolled past (out of the top of the viewport)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.bottom <= 0) dismiss();
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, dismissing, authenticated, notification.id]);

  if (!visible) return null;

  return (
    <div ref={ref} className="w-full bg-[#E8F4F0] border-b border-brand/15">
      <div className="mx-auto flex max-w-[1440px] items-start gap-3 px-4 py-3 sm:items-center sm:px-6 lg:px-10">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-white sm:mt-0">
          <Bell className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <strong className="text-sm font-bold text-brand-deep">{notification.title}</strong>
            <span className="text-sm leading-7 text-ink/90">{notification.body}</span>
          </div>
          <Link href="/notifications" className="mt-0.5 inline-block text-xs font-bold text-brand hover:underline">
            عرض جميع الإشعارات ←
          </Link>
        </div>
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            if (authenticated) {
              fetch("/api/notifications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ notification_id: notification.id, action: "seen_banner" }),
              }).catch(() => {});
            } else {
              try { sessionStorage.setItem(`seen_notification_${notification.id}`, "1"); } catch { /* ignore */ }
            }
          }}
          aria-label="إخفاء الإشعار"
          className="rounded-lg p-1.5 text-brand-deep/70 hover:bg-white/60 hover:text-brand-deep"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
