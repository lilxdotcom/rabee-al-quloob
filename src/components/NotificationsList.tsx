"use client";

import { Bell, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { NotificationItem } from "@/lib/types";
import EmptyState from "./EmptyState";

export default function NotificationsList({
  items,
  authenticated,
}: {
  items: NotificationItem[];
  authenticated: boolean;
}) {
  const [readIds, setReadIds] = useState<Set<string>>(
    new Set(items.filter((n) => n.read_at).map((n) => n.id)),
  );

  useEffect(() => {
    if (!authenticated) return;
    const unread = items.filter((n) => !n.read_at);
    unread.forEach((n) => {
      fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notification_id: n.id, action: "read" }),
      }).then((r) => { if (r.ok) setReadIds((prev) => new Set(prev).add(n.id)); }).catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-7 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white"><Bell className="h-5 w-5" /></span>
        <div>
          <h1 className="text-2xl font-extrabold text-ink">الإشعارات</h1>
          <p className="text-sm text-muted">التنبيهات والتذكيرات العامة من منصة ربيع القلوب</p>
        </div>
      </header>

      {items.length ? (
        <div className="space-y-3">
          {items.map((n) => (
            <article
              key={n.id}
              className={`rounded-2xl border p-5 card-shadow ${readIds.has(n.id) ? "border-line bg-white" : "border-brand/30 bg-brand-light/50"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-bold text-ink">{n.title}</h2>
                {readIds.has(n.id) ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted"><CheckCircle2 className="h-3.5 w-3.5" />مقروء</span>
                ) : (
                  <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">جديد</span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-8 text-ink/90">{n.body}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs text-muted">
                <span>{new Intl.DateTimeFormat("ar", { dateStyle: "long", timeStyle: "short" }).format(new Date(n.created_at))}</span>
                {n.link_url && (
                  <Link href={n.link_url} className="inline-flex items-center gap-1 font-bold text-brand hover:underline">
                    الانتقال إلى الصفحة
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="لا توجد إشعارات حالياً" description="ستظهر هنا التنبيهات والتذكيرات التي ترسلها المنصة." />
      )}
    </div>
  );
}
