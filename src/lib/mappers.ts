import { CATEGORY_LABELS, CATEGORY_ROUTES } from "./constants";
import type { ContentItem, HomeCardItem, Series } from "./types";

export function contentToCard(item: ContentItem): HomeCardItem {
  return {
    kind: "content",
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: item.description,
    image: item.thumbnail_url,
    category: CATEGORY_LABELS[item.content_type],
    categoryHref: CATEGORY_ROUTES[item.content_type],
    teacher: item.teacher?.name ?? null,
    duration: item.duration_seconds,
    meetingDate: item.meeting_date,
    href: `/watch/${item.slug}`,
  };
}

export function seriesToCard(item: Series): HomeCardItem {
  return {
    kind: "series",
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: item.description,
    image: item.cover_url,
    category: "سلسلة",
    categoryHref: "/series",
    teacher: item.teacher?.name ?? null,
    duration: null,
    meetingDate: null,
    href: `/series/${item.slug}`,
  };
}
