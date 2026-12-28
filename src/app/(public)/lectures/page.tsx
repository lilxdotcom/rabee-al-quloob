import type { Metadata } from "next";
import CategoryPageView from "@/components/CategoryPageView";
import { getContentList, getTeachers } from "@/lib/queries";
import { parseSearchParams, type RawParams } from "@/lib/params";
import type { ContentType } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "المحاضرات",
  description: "تصفح المحاضرات العلمية والتربوية في منصة ربيع القلوب.",
};

export default async function LecturesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const q = await parseSearchParams(searchParams);
  const page = Math.max(1, Number(q.page) || 1);
  const sort = q.sort === "oldest" || q.sort === "title" ? q.sort : "newest";
  const type: ContentType = "lecture";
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
      title="المحاضرات"
      subtitle="محاضرات علمية وتربوية تُعنى بالقرآن الكريم وعلومه."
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
