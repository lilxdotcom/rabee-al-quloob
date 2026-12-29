import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Persisted, deduplicated view counter used for the "الأكثر مشاهدة" carousel. */
export async function POST(request: Request) {
  let body: { content_id?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  const contentId = typeof body.content_id === "string" ? body.content_id : "";
  if (!UUID.test(contentId)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "الخدمة غير مهيأة" }, { status: 503 });

  const cookieName = `vw_${contentId.slice(0, 12)}`;
  const cookieHeader = request.headers.get("cookie") ?? "";
  if (cookieHeader.split(";").some((c) => c.trim().startsWith(`${cookieName}=`))) {
    return NextResponse.json({ counted: false });
  }

  const { data, error } = await supabase.rpc("increment_content_view", { p_content_id: contentId });
  if (error) return NextResponse.json({ error: "تعذّر تسجيل المشاهدة" }, { status: 500 });

  const res = NextResponse.json({ counted: true, count: data });
  res.cookies.set(cookieName, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 30,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
