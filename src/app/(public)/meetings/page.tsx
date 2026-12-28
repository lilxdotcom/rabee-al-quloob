import type { Metadata } from "next";
import CategoryPageView from "@/components/CategoryPageView";
import { getContentList, getTeachers } from "@/lib/queries";
import { parseSearchParams, type RawParams } from "@/lib/params";
import type { ContentType } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "اللقاءات",
  description: "تصفح اللقاءات المسجلة والمجدولة في منصة ربيع القلوب.",
};

export default async function MeetingsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const q = await parseSearchParams(searchParams);
  const page = Math.max(1, Number(q.page) || 1);
  const sort = q.sort === "oldest" || q.sort === "title" ? q.sort : "newest";
  const type: ContentType = "meeting";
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
      title="اللقاءات"
      subtitle="لقاءات مسجلة ومجدولة تجمع المتعلمين على العلم والعمل."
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
