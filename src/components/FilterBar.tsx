"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function FilterBar({
  showFeatured = true,
  showTeacher = true,
  teachers = [],
}: {
  showFeatured?: boolean;
  showTeacher?: boolean;
  teachers?: { id: string; name: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [term, setTerm] = useState(params.get("q") ?? "");

  useEffect(() => {
    const handle = setTimeout(() => {
      const current = params.get("q") ?? "";
      if (term.trim() === current) return;
      const next = new URLSearchParams(params.toString());
      if (term.trim()) next.set("q", term.trim());
      else next.delete("q");
      next.delete("page");
      router.push(`${window.location.pathname}?${next.toString()}`);
    }, 350);
    return () => clearTimeout(handle);
  }, [term, params, router]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`${window.location.pathname}?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3 card-shadow">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="ابحث بالعنوان أو الوصف..."
          aria-label="بحث في المحتوى"
          className="w-full rounded-lg border border-line bg-warm py-2.5 pr-10 pl-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:bg-white focus:outline-none"
        />
      </div>

      {showTeacher && teachers.length > 0 && (
        <select
          aria-label="تصفية حسب المعلم أو المتحدث"
          value={params.get("teacher") ?? ""}
          onChange={(e) => updateParam("teacher", e.target.value)}
          className="rounded-lg border border-line bg-warm px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
        >
          <option value="">كل المعلمين</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      )}

      {showFeatured && (
        <select
          aria-label="تصفية حسب المميز"
          value={params.get("featured") ?? ""}
          onChange={(e) => updateParam("featured", e.target.value)}
          className="rounded-lg border border-line bg-warm px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
        >
          <option value="">كل المحتوى</option>
          <option value="true">المحتوى المميز فقط</option>
        </select>
      )}

      <select
        aria-label="ترتيب النتائج"
        value={params.get("sort") ?? "newest"}
        onChange={(e) => updateParam("sort", e.target.value)}
        className="rounded-lg border border-line bg-warm px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
      >
        <option value="newest">الأحدث أولاً</option>
        <option value="oldest">الأقدم أولاً</option>
        <option value="title">حسب العنوان</option>
      </select>
    </div>
  );
}
