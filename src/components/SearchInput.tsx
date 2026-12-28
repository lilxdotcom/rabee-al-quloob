"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function SearchInput({ initial }: { initial: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [term, setTerm] = useState(initial);

  useEffect(() => {
    const handle = setTimeout(() => {
      const current = params.get("q") ?? "";
      if (term.trim() === current) return;
      const next = new URLSearchParams(params.toString());
      if (term.trim()) next.set("q", term.trim());
      else next.delete("q");
      next.delete("page");
      router.push(`/search?${next.toString()}`);
    }, 400);
    return () => clearTimeout(handle);
  }, [term, params, router]);

  return (
    <div className="relative min-w-[240px] flex-1">
      <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        name="q"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="اكتب كلمة للبحث..."
        aria-label="كلمة البحث"
        className="w-full rounded-lg border border-line bg-warm py-2.5 pr-10 pl-3 text-sm focus:border-brand focus:bg-white focus:outline-none"
      />
    </div>
  );
}
