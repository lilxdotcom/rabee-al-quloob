"use client";

import { useEffect } from "react";

export default function ViewTracker({ contentId }: { contentId: string }) {
  useEffect(() => {
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content_id: contentId }),
      keepalive: true,
    }).catch(() => {});
  }, [contentId]);
  return null;
}
