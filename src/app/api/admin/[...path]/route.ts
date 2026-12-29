import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { benefitSchema, contentSchema, notificationSchema, seriesSchema, settingsSchema, teacherSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ path: string[] }> };

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(_request: Request, { params }: Ctx) {
  // Independent authorization for every administrative API request.
  const ctx = await getAdminContext();
  if (!ctx) return bad("غير مصرح بالوصول", 401);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bad("الخدمة غير مهيأة", 503);
  const [section, id] = (await params).path;

  switch (section) {
    case "overview": {
      const [users, content, series, lessons, meetings, benefits, topViewed] = await Promise.all([
        supabase.from("user_roles").select("user_id", { count: "exact", head: true }),
        supabase.from("content").select("id", { count: "exact", head: true }).eq("is_published", true),
        supabase.from("series").select("id", { count: "exact", head: true }),
        supabase.from("content").select("id", { count: "exact", head: true }).eq("content_type", "lesson"),
        supabase.from("content").select("id", { count: "exact", head: true }).eq("content_type", "meeting"),
        supabase.from("benefits").select("id", { count: "exact", head: true }).eq("is_published", true),
        supabase.from("content").select("id, title, view_count").eq("is_published", true).order("view_count", { ascending: false }).limit(5),
      ]);
      const { data: recent } = await supabase
        .from("content")
        .select("id, title, content_type, is_published, created_at, updated_at, view_count")
        .order("updated_at", { ascending: false })
        .limit(8);
      return NextResponse.json({
        stats: {
          users: users.count ?? 0,
          publishedContent: content.count ?? 0,
          series: series.count ?? 0,
          lessons: lessons.count ?? 0,
          meetings: meetings.count ?? 0,
          benefits: benefits.count ?? 0,
        },
        topViewed: topViewed ?? [],
        recent: recent ?? [],
      });
    }
    case "content": {
      const base = supabase
        .from("content")
        .select("*, teacher:teachers(id,name)")
        .order("updated_at", { ascending: false });
      if (id) {
        const { data, error } = await base.eq("id", id).maybeSingle();
        if (error) return bad("تعذّر جلب المحتوى", 500);
        return NextResponse.json({ data: data ? [data] : [] });
      }
      const type = new URL(_request.url).searchParams.get("type");
      const { data, error } = await (type ? base.eq("content_type", type) : base);
      if (error) return bad("تعذّر جلب المحتوى", 500);
      return NextResponse.json({ data });
    }
    case "series": {
      const { data, error } = await supabase
        .from("series")
        .select("*, teacher:teachers(id,name), series_lessons(content_id, sort_order, content:content(id,title,slug,is_published))")
        .order("sort_order", { ascending: true })
        .order("updated_at", { ascending: false });
      if (error) return bad("تعذّر جلب السلاسل", 500);
      return NextResponse.json({ data });
    }
    case "teachers": {
      const { data, error } = await supabase.from("teachers").select("*").order("name");
      if (error) return bad("تعذّر جلب المعلمين", 500);
      return NextResponse.json({ data });
    }
    case "users": {
      const [profiles, roles] = await Promise.all([
        supabase.from("profiles").select("id, full_name, avatar_url, created_at").order("created_at", { ascending: false }).limit(200),
        supabase.from("user_roles").select("user_id, role, created_at, updated_at"),
      ]);
      const roleMap = new Map((roles.data ?? []).map((r) => [r.user_id, r.role]));
      return NextResponse.json({
        data: (profiles.data ?? []).map((p) => ({
          ...p,
          role: roleMap.get(p.id) ?? "user",
        })),
      });
    }
    case "settings": {
      const { data } = await supabase.from("platform_settings").select("key, value");
      const out: Record<string, string> = {};
      for (const row of data ?? []) out[row.key] = typeof row.value === "string" ? row.value : "";
      return NextResponse.json({ data: out });
    }
    case "benefits": {
      let query = supabase.from("benefits").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false });
      if (id) query = query.eq("id", id);
      const { data, error } = await query;
      if (error) return bad("تعذّر جلب الفوائد", 500);
      return NextResponse.json({ data });
    }
    case "notifications": {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) return bad("تعذّر جلب الإشعارات", 500);
      return NextResponse.json({ data });
    }
    default:
      return bad("مسار غير معروف", 404);
  }
}

function normalizeContentInput(data: ReturnType<typeof contentSchema.parse>) {
  return {
    title: data.title,
    slug: data.slug,
    description: data.description,
    summary: data.summary,
    benefits: data.benefits,
    thumbnail_url: data.thumbnail_url || null,
    youtube_url: data.youtube_url || null,
    content_type: data.content_type,
    teacher_id: data.teacher_id || null,
    meeting_date: data.meeting_date || null,
    duration_seconds: data.duration_seconds ?? null,
    is_published: data.is_published,
    is_featured: data.is_featured,
    is_selected: data.is_selected,
    sort_order: data.sort_order,
    published_at: data.is_published ? new Date().toISOString() : null,
  };
}

export async function POST(request: Request, { params }: Ctx) {
  const ctx = await getAdminContext();
  if (!ctx) return bad("غير مصرح بالوصول", 401);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bad("الخدمة غير مهيأة", 503);
  const [section] = (await params).path;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("بيانات غير صالحة");
  }

  switch (section) {
    case "content": {
      const parsed = contentSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase
        .from("content")
        .insert(normalizeContentInput(parsed.data))
        .select()
        .single();
      if (error) return bad(error.message.includes("duplicate") ? "الرابط المختصر مستخدم مسبقاً" : "تعذّر إنشاء المحتوى", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    case "series": {
      const parsed = seriesSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase
        .from("series")
        .insert({
          title: parsed.data.title,
          slug: parsed.data.slug,
          description: parsed.data.description,
          cover_url: parsed.data.cover_url || null,
          teacher_id: parsed.data.teacher_id || null,
          is_published: parsed.data.is_published,
          is_featured: parsed.data.is_featured,
          is_selected: parsed.data.is_selected,
          sort_order: parsed.data.sort_order,
        })
        .select()
        .single();
      if (error) return bad(error.message.includes("duplicate") ? "الرابط المختصر مستخدم مسبقاً" : "تعذّر إنشاء السلسلة", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    case "series-lessons": {
      const b = body as { series_id?: string; content_id?: string; sort_order?: number };
      if (!b.series_id || !b.content_id) return bad("السلسلة والدرس مطلوبان");
      const { data, error } = await supabase
        .from("series_lessons")
        .upsert({ series_id: b.series_id, content_id: b.content_id, sort_order: b.sort_order ?? 0 }, { onConflict: "content_id" })
        .select()
        .single();
      if (error) return bad("تعذّر إضافة الدرس إلى السلسلة", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    case "teachers": {
      const parsed = teacherSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase
        .from("teachers")
        .insert({
          name: parsed.data.name,
          bio: parsed.data.bio || null,
          image_url: parsed.data.image_url || null,
        })
        .select()
        .single();
      if (error) return bad(error.message.includes("duplicate") ? "الاسم مستخدم مسبقاً" : "تعذّر إضافة المعلم", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    case "benefits": {
      const parsed = benefitSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase.from("benefits").insert(parsed.data).select().single();
      if (error) return bad("تعذّر إضافة الفائدة", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    case "notifications": {
      const parsed = notificationSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase.from("notifications").insert({
        title: parsed.data.title,
        body: parsed.data.body,
        link_url: parsed.data.link_url || null,
        created_by: ctx.user.id,
      }).select().single();
      if (error) return bad("تعذّر إرسال الإشعار", 400);
      return NextResponse.json({ data }, { status: 201 });
    }
    default:
      return bad("مسار غير معروف", 404);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  const ctx = await getAdminContext();
  if (!ctx) return bad("غير مصرح بالوصول", 401);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bad("الخدمة غير مهيأة", 503);
  const [section, id] = (await params).path;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("بيانات غير صالحة");
  }

  switch (section) {
    case "content": {
      if (!id) return bad("معرّف المحتوى مطلوب");
      const parsed = contentSchema.partial().safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const patch: Record<string, unknown> = { ...parsed.data };
      if ("thumbnail_url" in patch) patch.thumbnail_url = patch.thumbnail_url || null;
      if ("youtube_url" in patch) patch.youtube_url = patch.youtube_url || null;
      if ("teacher_id" in patch) patch.teacher_id = patch.teacher_id || null;
      if ("meeting_date" in patch) patch.meeting_date = patch.meeting_date || null;
      if (patch.is_published === true) patch.published_at = new Date().toISOString();
      const { data, error } = await supabase.from("content").update(patch).eq("id", id).select().maybeSingle();
      if (error) return bad("تعذّر تحديث المحتوى", 400);
      return NextResponse.json({ data });
    }
    case "series": {
      if (!id) return bad("معرّف السلسلة مطلوب");
      const parsed = seriesSchema.partial().safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const patch: Record<string, unknown> = { ...parsed.data };
      if ("cover_url" in patch) patch.cover_url = patch.cover_url || null;
      if ("teacher_id" in patch) patch.teacher_id = patch.teacher_id || null;
      const { data, error } = await supabase.from("series").update(patch).eq("id", id).select().maybeSingle();
      if (error) return bad("تعذّر تحديث السلسلة", 400);
      return NextResponse.json({ data });
    }
    case "series-lessons": {
      const b = body as { series_id?: string; content_id?: string; sort_order?: number };
      if (!b.content_id || b.sort_order === undefined) return bad("بيانات غير صالحة");
      const { error } = await supabase
        .from("series_lessons")
        .update({ sort_order: b.sort_order })
        .eq("series_id", b.series_id ?? "")
        .eq("content_id", b.content_id);
      if (error) return bad("تعذّر تحديث ترتيب الدروس", 400);
      return NextResponse.json({ ok: true });
    }
    case "teachers": {
      if (!id) return bad("معرّف المعلم مطلوب");
      const parsed = teacherSchema.partial().safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase.from("teachers").update(parsed.data).eq("id", id).select().maybeSingle();
      if (error) return bad("تعذّر تحديث المعلم", 400);
      return NextResponse.json({ data });
    }
    case "users": {
      const b = body as { user_id?: string; role?: string };
      if (!b.user_id || !b.role) return bad("بيانات غير صالحة");
      const { error } = await supabase.rpc("admin_set_user_role", {
        target_user_id: b.user_id,
        new_role: b.role,
      });
      if (error) return bad(error.message.includes("super_admin") || error.message.includes("Forbidden") ? "صلاحية المسؤول العام مطلوبة لتغيير الأدوار" : "تعذّر تحديث الدور", 403);
      return NextResponse.json({ ok: true });
    }
    case "benefits": {
      if (!id) return bad("معرّف الفائدة مطلوب");
      const parsed = benefitSchema.partial().safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      const { data, error } = await supabase.from("benefits").update(parsed.data).eq("id", id).select().maybeSingle();
      if (error) return bad("تعذّر تحديث الفائدة", 400);
      return NextResponse.json({ data });
    }
    case "notifications": {
      if (!id) return bad("معرّف الإشعار مطلوب");
      const isActive = (body as { is_active?: unknown }).is_active;
      if (typeof isActive !== "boolean") return bad("بيانات غير صالحة");
      const { data, error } = await supabase
        .from("notifications")
        .update({ is_active: isActive })
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) return bad("تعذّر تحديث الإشعار", 400);
      return NextResponse.json({ data });
    }
    case "settings": {
      const parsed = settingsSchema.safeParse(body);
      if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
      // Validate social URLs: empty placeholder allowed, otherwise https only.
      for (const [key, value] of Object.entries(parsed.data)) {
        if (key.startsWith("social_") && value) {
          try {
            const u = new URL(value);
            if (u.protocol !== "https:") return bad("روابط التواصل يجب أن تبدأ بـ https");
          } catch {
            return bad(`رابط ${key} غير صالح`);
          }
        }
      }
      const entries = Object.entries(parsed.data).map(([key, value]) => ({
        key,
        value,
        updated_by: ctx.user.id,
      }));
      const { error } = await supabase.from("platform_settings").upsert(entries, { onConflict: "key" });
      if (error) return bad("تعذّر حفظ الإعدادات", 400);
      return NextResponse.json({ ok: true });
    }
    default:
      return bad("مسار غير معروف", 404);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const ctx = await getAdminContext();
  if (!ctx) return bad("غير مصرح بالوصول", 401);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bad("الخدمة غير مهيأة", 503);
  const [section, id] = (await params).path;
  if (!id) return bad("معرّف مطلوب");
  let error: { message: string } | null = null;
  if (section === "content") error = (await supabase.from("content").delete().eq("id", id)).error;
  else if (section === "series") error = (await supabase.from("series").delete().eq("id", id)).error;
  else if (section === "teachers") error = (await supabase.from("teachers").delete().eq("id", id)).error;
  else if (section === "benefits") error = (await supabase.from("benefits").delete().eq("id", id)).error;
  else if (section === "notifications") error = (await supabase.from("notifications").delete().eq("id", id)).error;
  else if (section === "series-lessons") {
    const url = new URL(_request.url);
    const seriesId = url.searchParams.get("series_id");
    error = (await supabase.from("series_lessons").delete().eq("series_id", seriesId ?? "").eq("content_id", id)).error;
  } else return bad("مسار غير معروف", 404);
  if (error) return bad("تعذّر الحذف", 400);
  return NextResponse.json({ ok: true });
}
