export type ContentType = "lesson" | "lecture" | "meeting";
export type UserRole = "user" | "admin" | "super_admin";

export interface Teacher {
  id: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Series {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_url: string | null;
  teacher_id: string | null;
  teacher?: Teacher | null;
  is_published: boolean;
  is_featured: boolean;
  is_selected: boolean;
  sort_order: number;
  lesson_count?: number;
  lessons?: ContentItem[];
  created_at: string;
  updated_at: string;
}

export interface ContentItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  summary: string;
  benefits: string[];
  thumbnail_url: string | null;
  youtube_url: string | null;
  content_type: ContentType;
  teacher_id: string | null;
  teacher?: Teacher | null;
  series?: { series_id: string; sort_order: number; series?: Series | null }[];
  meeting_date: string | null;
  duration_seconds: number | null;
  is_published: boolean;
  is_featured: boolean;
  is_selected: boolean;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProgressRecord {
  id: string;
  user_id: string;
  content_id: string;
  position_seconds: number;
  duration_seconds: number;
  completed: boolean;
  last_watched_at: string;
  created_at: string;
  updated_at: string;
  content?: ContentItem | null;
}

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlatformSettings {
  social_youtube: string;
  social_facebook: string;
  social_telegram: string;
  social_whatsapp: string;
  contact_email: string;
  platform_description: string;
}

export type HomeCardItem = {
  kind: "series" | "content";
  id: string;
  slug: string;
  title: string;
  description: string;
  image: string | null;
  category: string;
  categoryHref: string;
  teacher: string | null;
  duration: number | null;
  meetingDate: string | null;
  href: string;
};
