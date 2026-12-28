"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

export default function FollowSeriesButton({
  seriesId,
  initialFollowing,
  authenticated,
}: {
  seriesId: string;
  initialFollowing: boolean;
  authenticated: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  if (!authenticated) return null;

  async function toggle() {
    const supabase = getBrowserSupabase();
    if (!supabase || busy) return;
    setBusy(true);
    if (following) {
      const { error } = await supabase
        .from("series_follows")
        .delete()
        .eq("series_id", seriesId);
      if (!error) setFollowing(false);
    } else {
      const { error } = await supabase
        .from("series_follows")
        .insert({ series_id: seriesId });
      if (!error) setFollowing(true);
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
        following
          ? "border border-brand bg-brand-light text-brand-deep"
          : "bg-brand text-white hover:bg-brand-deep"
      } disabled:opacity-60`}
    >
      {following ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      {following ? "تتابع هذه السلسلة" : "متابعة السلسلة"}
    </button>
  );
}
