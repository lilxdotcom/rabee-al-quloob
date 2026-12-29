"use client";

import { BookOpen, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { BenefitItem } from "@/lib/types";
import EmptyState from "./EmptyState";

export default function BenefitsView({ items }: { items: BenefitItem[] }) {
  const [active, setActive] = useState<BenefitItem | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <header className="mb-8">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">الفوائد</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          بطاقات تجمع فوائد القرآن الكريم وحفظه، المستوحاة من آيات وأحاديث، مع شرحها عند الضغط على كل بطاقة.
        </p>
      </header>

      {items.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActive(b)}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 text-right card-shadow card-shadow-hover transition hover:-translate-y-0.5 hover:border-brand/40"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-deep">
                <Sparkles className="h-3.5 w-3.5" />
                {b.source_type === "verse" ? "آية كريمة" : "حديث شريف"}
              </span>
              <h2 className="mt-4 text-lg font-bold leading-snug text-ink group-hover:text-brand-deep">
                {b.title}
              </h2>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-muted">{b.benefit}</p>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <span>{b.source_reference}</span>
                <span className="font-bold text-brand">اقرأ الشرح ←</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title="لا توجد فوائد منشورة بعد" description="ستظهر البطاقات هنا فور إضافتها ونشرها." />
      )}

      {active && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="benefit-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActive(null);
          }}
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 card-shadow sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-deep">
                  <BookOpen className="h-3.5 w-3.5" />
                  {active.source_type === "verse" ? "آية كريمة" : "حديث شريف"}
                </span>
                <h2 id="benefit-dialog-title" className="mt-3 text-xl font-extrabold text-ink sm:text-2xl">
                  {active.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="إغلاق"
                className="rounded-lg p-2 text-muted hover:bg-warm hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-brand-light/70 px-5 py-5 text-center">
              <p className={active.source_type === "verse" ? "quran-text text-xl text-brand-deep sm:text-2xl" : "text-base leading-9 text-ink"}>
                {active.source_text}
              </p>
              <p className="mt-3 text-xs font-bold text-brand-deep">{active.source_reference}</p>
            </div>

            <div className="mt-6 space-y-3">
              <h3 className="text-base font-bold text-brand-deep">الفائدة</h3>
              <p className="text-[15px] leading-8 text-ink">{active.benefit}</p>
            </div>

            {active.explanation && (
              <div className="mt-5 space-y-3 border-t border-line pt-5">
                <h3 className="text-base font-bold text-brand-deep">الشرح</h3>
                <p className="whitespace-pre-line text-sm leading-8 text-ink/90">{active.explanation}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
