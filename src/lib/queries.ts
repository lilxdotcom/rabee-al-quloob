import type { SupabaseClient } from "@supabase/supabase-js";
import { CATEGORY_LABELS, CATEGORY_ROUTES, DEFAULT_SETTINGS } from "./constants";
import type {
  BenefitItem,
  NotificationItem,
  ContentItem,
  ContentType,
  HomeCardItem,
  PlatformSettings,
  ProgressRecord,
  Series,
  Teacher,
} from "./types";
import { createSupabaseServerClient } from "./supabase/server";

type DB = SupabaseClient;

const CONTENT_SELECT =
  "*, teacher:teachers(*), series:series_lessons(series_id, sort_order, series:series(*))";
const SERIES_SELECT = "*, teacher:teachers(*)";

/** Supabase returns a to-one object for series_lessons because content_id is unique. */
function normalizeSeriesLinks(value: unknown): ContentItem["series"] {
  if (!value) return [];
  if (Array.isArray(value)) return value as ContentItem["series"];
  return [value as NonNullable<ContentItem["series"]>[number]];
}

function normalizeContent(row: unknown): ContentItem {
  const item = row as ContentItem & { series?: unknown };
  return { ...item, series: normalizeSeriesLinks(item.series) };
}

function toHomeCard(item: ContentItem | Series, kind: "content" | "series"): HomeCardItem {
  if (kind === "series") {
    const s = item as Series;
    return {
      kind: "series",
      id: s.id,
      slug: s.slug,
      title: s.title,
      description: s.description,
      image: s.cover_url,
      category: "سلسلة",
      categoryHref: "/series",
      teacher: s.teacher?.name ?? null,
      duration: null,
      meetingDate: null,
      href: `/series/${s.slug}`,
    };
  }
  const c = item as ContentItem;
  return {
    kind: "content",
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    image: c.thumbnail_url,
    category: CATEGORY_LABELS[c.content_type],
    categoryHref: CATEGORY_ROUTES[c.content_type],
    teacher: c.teacher?.name ?? null,
    duration: c.duration_seconds,
    meetingDate: c.meeting_date,
    href: `/watch/${c.slug}`,
  };
}

export async function getSettings(db?: DB): Promise<PlatformSettings> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return DEFAULT_SETTINGS;
  const { data } = await client.from("platform_settings").select("key, value");
  const result: PlatformSettings = { ...DEFAULT_SETTINGS };
  for (const row of data ?? []) {
    if (row.key in result) {
      const value = row.value;
      (result as unknown as Record<string, string>)[row.key] =
        typeof value === "string" ? value : "";
    }
  }
  return result;
}

export async function getHomeCarousel(db?: DB): Promise<HomeCardItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const [contentRes, seriesRes] = await Promise.all([
    client
      .from("content")
      .select(CONTENT_SELECT)
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false })
      .limit(20),
    client
      .from("series")
      .select(SERIES_SELECT)
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .limit(10),
  ]);
  const items = [
    ...(contentRes.data ?? []).map((c) => toHomeCard(c as unknown as ContentItem, "content")),
    ...(seriesRes.data ?? []).map((s) => toHomeCard(s as unknown as Series, "series")),
  ];
  return items.slice(0, 20);
}

/** Actual most-watched published content based on persisted view_count. */
export async function getMostWatchedContent(limit = 12, db?: DB): Promise<ContentItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("content")
    .select(CONTENT_SELECT)
    .eq("is_published", true)
    .order("view_count", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ContentItem[];
}

export async function getNotifications(userId?: string, db?: DB): Promise<NotificationItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("notifications")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(50);
  const items = (data ?? []) as NotificationItem[];
  if (!userId) return items;
  const { data: reads } = await client
    .from("notification_reads")
    .select("notification_id, read_at, seen_banner_at")
    .eq("user_id", userId);
  const map = new Map((reads ?? []).map((r) => [r.notification_id, r]));
  return items.map((n) => ({ ...n, ...map.get(n.id) }));
}

/** Latest notification whose homepage banner the user has not passed yet. */
export async function getNotificationBanner(userId?: string, db?: DB): Promise<NotificationItem | null> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return null;
  const { data } = await client
    .from("notifications")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(10);
  const items = (data ?? []) as NotificationItem[];
  if (!items.length) return null;
  if (!userId) return items[0];
  const { data: reads } = await client
    .from("notification_reads")
    .select("notification_id, seen_banner_at")
    .eq("user_id", userId)
    .in("notification_id", items.map((n) => n.id));
  const seen = new Set((reads ?? []).filter((r) => r.seen_banner_at).map((r) => r.notification_id));
  return items.find((n) => !seen.has(n.id)) ?? null;
}

export async function getBenefits(db?: DB): Promise<BenefitItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("benefits")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data ?? []) as BenefitItem[];
}

export async function getSelectedContent(db?: DB): Promise<HomeCardItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const [contentRes, seriesRes] = await Promise.all([
    client
      .from("content")
      .select(CONTENT_SELECT)
      .eq("is_published", true)
      .eq("is_selected", true)
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false })
      .limit(16),
    client
      .from("series")
      .select(SERIES_SELECT)
      .eq("is_published", true)
      .eq("is_selected", true)
      .order("sort_order", { ascending: true })
      .limit(8),
  ]);
  return [
    ...(contentRes.data ?? []).map((c) => toHomeCard(c as unknown as ContentItem, "content")),
    ...(seriesRes.data ?? []).map((s) => toHomeCard(s as unknown as Series, "series")),
  ].slice(0, 16);
}

export interface ContentFilter {
  type?: ContentType;
  search?: string;
  seriesId?: string;
  teacherId?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
  sort?: "newest" | "oldest" | "title";
}

export async function getContentList(filter: ContentFilter = {}, db?: DB) {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return { items: [] as ContentItem[], total: 0 };
  const page = Math.max(1, filter.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, filter.pageSize ?? 12));
  let query = client.from("content").select(CONTENT_SELECT, { count: "exact" }).eq("is_published", true);

  if (filter.type) query = query.eq("content_type", filter.type);
  if (filter.seriesId) {
    const { data: links } = await client
      .from("series_lessons")
      .select("content_id")
      .eq("series_id", filter.seriesId);
    const ids = (links ?? []).map((l) => l.content_id);
    if (!ids.length) return { items: [], total: 0 };
    query = query.in("id", ids);
  }
  if (filter.teacherId) query = query.eq("teacher_id", filter.teacherId);
  if (filter.featured) query = query.eq("is_featured", true);
  if (filter.search) {
    const q = filter.search.replace(/[,()]/g, " ").trim();
    if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }
  if (filter.sort === "oldest") query = query.order("published_at", { ascending: true });
  else if (filter.sort === "title") query = query.order("title", { ascending: true });
  else query = query.order("published_at", { ascending: false }).order("sort_order", { ascending: true });

  const { data, count } = await query.range((page - 1) * pageSize, page * pageSize - 1);
  return { items: (data ?? []).map(normalizeContent), total: count ?? 0 };
}

export async function getSeriesList(db?: DB): Promise<Series[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("series")
    .select(`${SERIES_SELECT}, series_lessons(count)`)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data ?? []).map((row) => ({
    ...(row as unknown as Series),
    lesson_count: row.series_lessons?.[0]?.count ?? 0,
  }));
}

export async function getSeriesBySlug(slug: string, db?: DB): Promise<Series | null> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return null;
  const { data } = await client
    .from("series")
    .select(SERIES_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!data) return null;
  const series = data as unknown as Series;
  const { data: lessons } = await client
    .from("series_lessons")
    .select(`sort_order, content:content(${CONTENT_SELECT})`)
    .eq("series_id", series.id)
    .order("sort_order", { ascending: true });
  series.lessons = (lessons ?? [])
    .map((l) => l.content as unknown as ContentItem | null)
    .filter((c): c is ContentItem => Boolean(c && c.is_published));
  series.lesson_count = series.lessons.length;
  return series;
}

export async function getContentBySlug(slug: string, db?: DB): Promise<ContentItem | null> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return null;
  const { data } = await client
    .from("content")
    .select(CONTENT_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data ? normalizeContent(data) : null;
}

export async function getRelatedContent(item: ContentItem, limit = 6, db?: DB): Promise<ContentItem[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const seriesIds = (item.series ?? []).map((s) => s.series_id).filter(Boolean);
  const query = client
    .from("content")
    .select(CONTENT_SELECT)
    .eq("is_published", true)
    .neq("id", item.id);

  if (seriesIds.length) {
    const { data: links } = await client
      .from("series_lessons")
      .select("content_id")
      .in("series_id", seriesIds);
    const ids = (links ?? []).map((l) => l.content_id);
    if (ids.length) {
      const { data } = await query.in("id", ids).limit(limit);
      if (data?.length) return data.map(normalizeContent);
    }
  }
  const { data } = await query.eq("content_type", item.content_type).limit(limit);
  return (data ?? []).map(normalizeContent);
}

export async function getTeachers(db?: DB): Promise<Teacher[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client.from("teachers").select("*").order("name");
  return (data ?? []) as Teacher[];
}

/** Database-backed search across title, description, teacher and series name. */
export async function searchContent(
  q: string,
  filters: { type?: ContentType; teacherId?: string; featured?: boolean; page?: number } = {},
  db?: DB,
) {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return { items: [] as ContentItem[], total: 0 };
  const term = q.trim().replace(/[,()]/g, " ");
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = 18;

  let query = client.from("content").select(CONTENT_SELECT, { count: "exact" }).eq("is_published", true);
  if (filters.type) query = query.eq("content_type", filters.type);
  if (filters.teacherId) query = query.eq("teacher_id", filters.teacherId);
  if (filters.featured) query = query.eq("is_featured", true);
  if (term) {
    // Resolve matching teacher and series IDs first, then combine with content text matches.
    const [teacherRes, seriesRes] = await Promise.all([
      client.from("teachers").select("id").ilike("name", `%${term}%`),
      client.from("series").select("id").ilike("title", `%${term}%`),
    ]);
    const teacherIds = (teacherRes.data ?? []).map((t) => t.id);
    const seriesIds = (seriesRes.data ?? []).map((s) => s.id);
    const orParts = [`title.ilike.%${term}%`, `description.ilike.%${term}%`];
    if (teacherIds.length) orParts.push(`teacher_id.in.(${teacherIds.join(",")})`);
    if (seriesIds.length) {
      const { data: links } = await client
        .from("series_lessons")
        .select("content_id")
        .in("series_id", seriesIds);
      const ids = (links ?? []).map((l) => l.content_id);
      if (ids.length) orParts.push(`id.in.(${ids.join(",")})`);
    }
    query = query.or(orParts.join(","));
  }
  const { data, count } = await query
    .order("published_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  return { items: (data ?? []).map(normalizeContent), total: count ?? 0 };
}

export async function getUserProgress(userId: string, db?: DB): Promise<ProgressRecord[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("user_progress")
    .select("*, content:content(*)")
    .eq("user_id", userId)
    .order("last_watched_at", { ascending: false });
  return (data ?? []) as unknown as ProgressRecord[];
}

export async function getProgressForContent(userId: string, contentId: string, db?: DB) {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return null;
  const { data } = await client
    .from("user_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("content_id", contentId)
    .maybeSingle();
  return (data as unknown as ProgressRecord) ?? null;
}

export async function getFollowedSeries(userId: string, db?: DB): Promise<Series[]> {
  const client = db ?? (await createSupabaseServerClient());
  if (!client) return [];
  const { data } = await client
    .from("series_follows")
    .select("series:series(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => r.series as unknown as Series).filter(Boolean);
}

export function percentComplete(progress: Pick<ProgressRecord, "position_seconds" | "duration_seconds" | "completed">): number {
  if (progress.completed) return 100;
  if (!progress.duration_seconds || progress.duration_seconds <= 0) return 0;
  return Math.min(100, Math.round((progress.position_seconds / progress.duration_seconds) * 100));
}
