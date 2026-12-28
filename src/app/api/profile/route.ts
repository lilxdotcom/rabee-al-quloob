import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "الخدمة غير مهيأة" }, { status: 503 });

  let body: { full_name?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
  if (fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json({ error: "الاسم يجب أن يكون بين حرفين و120 حرفاً" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", ctx.user.id)
    .select("id, full_name, avatar_url, updated_at")
    .single();

  if (error) return NextResponse.json({ error: "تعذّر تحديث الملف الشخصي" }, { status: 500 });
  return NextResponse.json({ profile: data });
}
