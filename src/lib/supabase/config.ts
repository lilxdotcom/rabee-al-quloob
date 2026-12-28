export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_ANON_KEY.includes("<")
  );
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured && configured.startsWith("http")) return configured.replace(/\/$/, "");
  return "http://localhost:3000";
}

export const MISSING_CONFIG_MESSAGE =
  "المنصة بحاجة إلى إعداد الاتصال بقاعدة البيانات (Supabase). يرجى مراجعة ملف الإعدادات أو التواصل مع الإدارة.";
