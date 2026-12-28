import { BookOpen, SearchX } from "lucide-react";

export default function EmptyState({
  title = "لا يوجد محتوى منشور بعد",
  description = "سيظهر المحتوى التعليمي هنا فور إضافته ونشره.",
  variant = "content",
}: {
  title?: string;
  description?: string;
  variant?: "content" | "search";
}) {
  const Icon = variant === "search" ? SearchX : BookOpen;
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-light text-brand">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted">{description}</p>
    </div>
  );
}
