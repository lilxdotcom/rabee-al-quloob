"use client";

import { AlertCircle, CheckCircle2, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { extractYouTubeId } from "@/lib/youtube";

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
            onError?: (event: { data: number }) => void;
          };
        },
      ) => YTPlayer;
      PlayerState?: { ENDED: number; PLAYING: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
  playVideo: () => void;
}

export default function YouTubePlayer({
  youtubeUrl,
  contentId,
  resumeAt = 0,
  authenticated,
  initiallyCompleted = false,
}: {
  youtubeUrl: string | null;
  contentId: string;
  resumeAt?: number;
  authenticated: boolean;
  initiallyCompleted?: boolean;
}) {
  const videoId = extractYouTubeId(youtubeUrl);
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const lastSavedRef = useRef<number>(0);
  const [apiError, setApiError] = useState(false);
  const [completed, setCompleted] = useState(initiallyCompleted);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const saveProgress = useCallback(
    async (position: number, duration: number, forceCompleted?: boolean) => {
      if (!authenticated || !videoId) return;
      const pos = Math.max(0, Math.floor(position));
      const dur = Math.max(0, Math.floor(duration));
      if (pos === lastSavedRef.current && forceCompleted === undefined) return;
      lastSavedRef.current = pos;
      setSaving(true);
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: JSON.stringify({
            content_id: contentId,
            position_seconds: pos,
            duration_seconds: dur || resumeAt || 0,
            ...(forceCompleted !== undefined ? { completed: forceCompleted } : {}),
          }),
        });
        if (res.ok) {
          const json = await res.json().catch(() => ({}));
          if (json.completed) setCompleted(true);
        }
      } catch {
        // Network failure: next polling tick retries.
      } finally {
        setSaving(false);
      }
    },
    [authenticated, videoId, contentId, resumeAt],
  );

  useEffect(() => {
    if (!videoId || !hostRef.current) return;
    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | null = null;

    const initPlayer = () => {
      if (cancelled || !hostRef.current || !window.YT?.Player) return;
      try {
        playerRef.current = new window.YT.Player(hostRef.current, {
          videoId,
          playerVars: {
            rel: "0",
            modestbranding: "1",
            playsinline: "1",
            hl: "ar",
            ...(resumeAt > 5 ? { start: String(Math.floor(resumeAt)) } : {}),
          },
          events: {
            onStateChange: (event) => {
              if (!authenticated || !playerRef.current) return;
              const state = event.data;
              const pos = playerRef.current.getCurrentTime?.() ?? 0;
              const dur = playerRef.current.getDuration?.() ?? 0;
              if (state === 1 /* PLAYING */) {
                if (interval) clearInterval(interval);
                interval = setInterval(() => {
                  const p = playerRef.current;
                  if (!p) return;
                  void saveProgress(p.getCurrentTime?.() ?? 0, p.getDuration?.() ?? 0);
                }, 5000);
              } else {
                if (interval) {
                  clearInterval(interval);
                  interval = null;
                }
                if (state === 0 /* ENDED */) {
                  void saveProgress(dur, dur, true);
                } else if (state === 2 /* PAUSED */) {
                  void saveProgress(pos, dur);
                }
              }
            },
            onError: () => setApiError(true),
          },
        });
      } catch {
        setApiError(true);
      }
    };

    if (window.YT?.Player) initPlayer();
    else {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        initPlayer();
      };
    }

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [videoId, resumeAt, authenticated, saveProgress]);

  async function markComplete() {
    const player = playerRef.current;
    const pos = player?.getCurrentTime?.() ?? resumeAt;
    const dur = player?.getDuration?.() ?? 0;
    await saveProgress(dur || pos, dur || pos, true);
    setCompleted(true);
    setNotice("تم تسجيل هذا المحتوى كمكتمل.");
  }

  if (!videoId) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-line bg-[#202B28] px-6 text-center text-white">
        <AlertCircle className="mb-3 h-8 w-8 text-[#F0B462]" />
        <p className="font-bold">تعذّر تحميل الفيديو</p>
        <p className="mt-1 max-w-md text-sm text-white/75">رابط الفيديو غير صالح أو غير متاح حالياً.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#111] card-shadow">
        {apiError ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <AlertCircle className="mb-3 h-8 w-8 text-[#F0B462]" />
            <p className="font-bold">تعذّر تشغيل الفيديو داخل المنصة</p>
            <p className="mt-1 text-sm text-white/75">تحقق من اتصالك بالإنترنت أو من إتاحة الفيديو على يوتيوب.</p>
          </div>
        ) : (
          <div ref={hostRef} className="h-full w-full" aria-label="مشغّل الفيديو" />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <div className="flex items-center gap-2">
          {resumeAt > 5 && !completed && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-light px-2.5 py-1 font-medium text-brand-deep">
              <Play className="h-3 w-3" />
              استئناف من {Math.floor(resumeAt / 60)}:{String(Math.floor(resumeAt % 60)).padStart(2, "0")}
            </span>
          )}
          {authenticated && saving && <span>جارٍ حفظ التقدم…</span>}
          {authenticated && !saving && resumeAt > 0 && !completed && <span>يتم حفظ تقدمك تلقائياً</span>}
        </div>
        {authenticated && !completed && (
          <button
            type="button"
            onClick={markComplete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-white px-3 py-1.5 font-bold text-brand-deep transition hover:border-brand hover:bg-brand-light"
          >
            <CheckCircle2 className="h-4 w-4" />
            تحديد كمكتمل
          </button>
        )}
        {completed && (
          <span className="inline-flex items-center gap-1.5 font-bold text-brand">
            <CheckCircle2 className="h-4 w-4" />
            مكتمل
          </span>
        )}
      </div>
      {notice && <p role="status" className="mt-2 text-xs font-medium text-brand">{notice}</p>}
      {!authenticated && (
        <p className="mt-3 rounded-lg bg-brand-light px-3 py-2.5 text-xs leading-6 text-brand-deep">
          يمكنك المشاهدة الآن، وسجّل حسابك لحفظ تقدمك والعودة من حيث وصلت.
        </p>
      )}
    </div>
  );
}
