import type { Metadata } from "next";
import CategoryPageView from "@/components/CategoryPageView";
import { getContentList, getTeachers } from "@/lib/queries";
import { parseSearchParams, type RawParams } from "@/lib/params";
import type { ContentType } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "الدروس",
  description: "تصفح الدروس التعليمية في منصة ربيع القلوب.",
};

export default async function LessonsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const q = await parseSearchParams(searchParams);
  const page = Math.max(1, Number(q.page) || 1);
  const sort = q.sort === "oldest" || q.sort === "title" ? q.sort : "newest";
  const type: ContentType = "lesson";
  const [{ items, total }, teachers] = await Promise.all([
    getContentList({
      type,
      search: q.q,
      teacherId: q.teacher,
      featured: q.featured === "true",
      sort,
      page,
      pageSize: 12,
    }),
    getTeachers(),
  ]);

  return (
    <CategoryPageView
      title="الدروس"
      subtitle="دروس تعليمية منظّمة تساعد على الحفظ والفهم والتدبر والعمل."
      type={type}
      items={items}
      total={total}
      page={page}
      pageSize={12}
      teachers={teachers.map((t) => ({ id: t.id, name: t.name }))}
      query={q}
    />
  );
}
