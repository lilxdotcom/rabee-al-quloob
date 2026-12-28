const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Validates and normalizes a YouTube URL into its 11-character video ID.
 * Returns null for anything that is not a recognized YouTube video URL.
 */
export function extractYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
    let id: string | null = null;

    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const segments = url.pathname.split("/").filter(Boolean);
      if (segments[0] === "watch") {
        id = url.searchParams.get("v");
      } else if (
        (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live") &&
        segments[1]
      ) {
        id = segments[1];
      }
    }
    return id && YOUTUBE_ID.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Only trusted YouTube embed hosts are ever rendered. */
export function buildYouTubeEmbedUrl(
  input: string | null | undefined,
  options?: { start?: number; autoplay?: boolean },
): string | null {
  const id = extractYouTubeId(input);
  if (!id) return null;
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    hl: "ar",
    dir: "rtl",
    playsinline: "1",
  });
  if (options?.start && options.start > 0) {
    params.set("start", String(Math.floor(options.start)));
  }
  if (options?.autoplay) params.set("autoplay", "1");
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function buildYouTubeThumbnail(input: string | null | undefined): string | null {
  const id = extractYouTubeId(input);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
