import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { notificationActionSchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "الخدمة غير مهيأة" }, { status: 503 });

  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const parsed = notificationActionSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  const { notification_id, action } = parsed.data;

  // Verify notification exists
  const { data: notification } = await supabase
    .from("notifications")
    .select("id")
    .eq("id", notification_id)
    .eq("is_active", true)
    .maybeSingle();
  if (!notification) return NextResponse.json({ error: "الإشعار غير موجود" }, { status: 404 });

  const field = action === "read" ? { read_at: new Date().toISOString() } : { seen_banner_at: new Date().toISOString() };
  const { error } = await supabase.from("notification_reads").upsert(
    { user_id: ctx.user.id, notification_id, ...field },
    { onConflict: "user_id,notification_id" },
  );
  if (error) return NextResponse.json({ error: "تعذّر تحديث حالة الإشعار" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
