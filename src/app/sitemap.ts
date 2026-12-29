import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticRoutes = [
    "",
    "/series",
    "/lessons",
    "/benefits",
    "/meetings",
    "/search",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const supabase = await createSupabaseServerClient();
  if (!supabase) return staticRoutes;

  const [content, series] = await Promise.all([
    supabase.from("content").select("slug, updated_at").eq("is_published", true).limit(1000),
    supabase.from("series").select("slug, updated_at").eq("is_published", true).limit(1000),
  ]);

  return [
    ...staticRoutes,
    ...(content.data ?? []).map((c) => ({
      url: `${base}/watch/${c.slug}`,
      lastModified: new Date(c.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...(series.data ?? []).map((s) => ({
      url: `${base}/series/${s.slug}`,
      lastModified: new Date(s.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
