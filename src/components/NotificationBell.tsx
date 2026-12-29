"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

export default function NotificationBell({ className = "" }: { className?: string }) {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let active = true;

    async function refresh() {
      if (!active || !supabase) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setUnread(0); return; }
      const [{ count }, { data: reads }] = await Promise.all([
        supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_active", true),
        supabase.from("notification_reads").select("notification_id, read_at").eq("user_id", user.id),
      ]);
      const read = new Set(
        ((reads ?? []) as { notification_id: string; read_at: string | null }[])
          .filter((r) => r.read_at)
          .map((r) => r.notification_id),
      );
      setUnread(Math.max(0, (count ?? 0) - read.size));
    }

    void refresh();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void refresh(); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  return (
    <Link
      href="/notifications"
      aria-label={unread > 0 ? `الإشعارات، ${unread} غير مقروء` : "الإشعارات"}
      title="الإشعارات"
      className={`relative inline-flex items-center justify-center rounded-lg p-2.5 transition-colors hover:bg-white/10 ${className}`}
    >
      <Bell className="h-[19px] w-[19px]" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -left-0.5 grid min-w-[17px] place-items-center rounded-full bg-[#D9534F] px-1 text-[10px] font-bold leading-[17px] text-white ring-2 ring-brand">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
