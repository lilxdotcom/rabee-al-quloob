import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { COMPLETION_THRESHOLD } from "@/lib/constants";
import { progressSchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "الخدمة غير مهيأة" }, { status: 503 });

  let raw: unknown;
  try {
    const text = await request.text();
    raw = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const parsed = progressSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات التقدم غير صالحة" }, { status: 400 });
  }
  const { content_id, position_seconds, duration_seconds, completed } = parsed.data;

  // Verify content exists and is published
  const { data: content } = await supabase
    .from("content")
    .select("id, duration_seconds")
    .eq("id", content_id)
    .eq("is_published", true)
    .maybeSingle();
  if (!content) return NextResponse.json({ error: "المحتوى غير موجود" }, { status: 404 });

  const { data: existing } = await supabase
    .from("user_progress")
    .select("*")
    .eq("user_id", ctx.user.id)
    .eq("content_id", content_id)
    .maybeSingle();

  const duration = duration_seconds || existing?.duration_seconds || content.duration_seconds || 0;
  const reachedThreshold = duration > 0 && position_seconds >= duration * COMPLETION_THRESHOLD;
  const isCompleted =
    completed === true ? true : completed === false ? false : Boolean(existing?.completed) || reachedThreshold;
  const nextPosition = isCompleted && duration > 0 ? Math.max(position_seconds, duration) : position_seconds;

  const payload = {
    user_id: ctx.user.id,
    content_id,
    position_seconds: nextPosition,
    duration_seconds: duration,
    completed: isCompleted,
    last_watched_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("user_progress")
    .upsert(payload, { onConflict: "user_id,content_id" })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "تعذّر حفظ التقدم" }, { status: 500 });
  return NextResponse.json({ progress: data, completed: data.completed });
}
