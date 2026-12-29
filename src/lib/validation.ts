import { z } from "zod";
import { extractYouTubeId } from "./youtube";

export const slugSchema = z
  .string()
  .trim()
  .min(2, "الرابط المختصر قصير جداً")
  .max(120)
  .regex(/^[a-z0-9-]+$/, "استخدم أحرفاً لاتينية صغيرة وأرقاماً وشرطات فقط");

export const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === "https:" && (u.hostname.endsWith(".supabase.co") || u.hostname === "i.ytimg.com" || u.hostname === "img.youtube.com" || u.hostname === "images.unsplash.com");
      } catch {
        return false;
      }
    },
    "رابط الصورة غير صالح أو غير مدعوم",
  )
  .or(z.literal(""));

export const youtubeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || extractYouTubeId(v) !== null, "رابط يوتيوب غير صالح");

export const contentSchema = z.object({
  title: z.string().trim().min(2, "العنوان مطلوب").max(200),
  slug: slugSchema,
  description: z.string().trim().max(4000).default(""),
  summary: z.string().trim().max(6000).default(""),
  benefits: z.array(z.string().trim().min(1).max(500)).max(30).default([]),
  thumbnail_url: safeImageUrlSchema.default(""),
  youtube_url: youtubeUrlSchema.default(""),
  content_type: z.enum(["lesson", "lecture", "meeting"]),
  teacher_id: z.string().uuid().nullable().optional(),
  meeting_date: z.string().nullable().optional(),
  duration_seconds: z.number().int().positive().nullable().optional(),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_selected: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const seriesSchema = z.object({
  title: z.string().trim().min(2, "العنوان مطلوب").max(200),
  slug: slugSchema,
  description: z.string().trim().max(4000).default(""),
  cover_url: safeImageUrlSchema.default(""),
  teacher_id: z.string().uuid().nullable().optional(),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_selected: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const teacherSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(150),
  bio: z.string().trim().max(3000).default(""),
  image_url: safeImageUrlSchema.default(""),
});

export const progressSchema = z.object({
  content_id: z.string().uuid(),
  position_seconds: z.number().int().min(0).max(864000),
  duration_seconds: z.number().int().min(0).max(864000).default(0),
  completed: z.boolean().optional(),
});

export const settingsSchema = z.object({
  social_youtube: z.string().trim().max(500),
  social_facebook: z.string().trim().max(500),
  social_telegram: z.string().trim().max(500),
  social_whatsapp: z.string().trim().max(500),
  social_instagram: z.string().trim().max(500),
  contact_email: z.string().trim().max(200),
  platform_description: z.string().trim().max(1000),
});

export const notificationSchema = z.object({
  title: z.string().trim().min(2, "العنوان مطلوب").max(200),
  body: z.string().trim().min(2, "نص الإشعار مطلوب").max(2000),
  link_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || (v.startsWith("/") && !v.startsWith("//")), "رابط الإشعار يجب أن يكون مساراً داخلياً")
    .default(""),
});

export const notificationActionSchema = z.object({
  notification_id: z.string().uuid(),
  action: z.enum(["read", "seen_banner"]),
});

export const benefitSchema = z.object({
  title: z.string().trim().min(2, "العنوان مطلوب").max(200),
  source_type: z.enum(["verse", "hadith"]),
  source_text: z.string().trim().min(2, "نص الآية أو الحديث مطلوب").max(3000),
  source_reference: z.string().trim().min(2, "المصدر مطلوب").max(300),
  benefit: z.string().trim().min(2, "الفائدة مطلوبة").max(600),
  explanation: z.string().trim().max(8000).default(""),
  is_published: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});
