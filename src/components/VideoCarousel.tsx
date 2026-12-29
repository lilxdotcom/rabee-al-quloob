"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HomeCardItem } from "@/lib/types";
import ContentCard from "./ContentCard";

export default function VideoCarousel({ items }: { items: HomeCardItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // In RTL, scrollLeft = 0 is the rightmost edge and decreases towards the left.
    setAtStart(el.scrollLeft >= -2);
    setAtEnd(el.scrollLeft <= -(el.scrollWidth - el.clientWidth) + 2);
  }, []);

  useEffect(() => {
    updateEdges();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges, items.length]);

  function scroll(direction: "next" | "prev") {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-carousel-card]");
    const gap = parseFloat(getComputedStyle(el).gap) || 16;
    const amount = (card?.offsetWidth ?? 280) + gap;
    // Next in RTL goes visually left => negative scrollLeft.
    el.scrollBy({ left: direction === "next" ? -amount : amount, behavior: "smooth" });
  }

  if (!items.length) return null;

  return (
    <div className="relative">
      <div
        ref={trackRef}
        dir="rtl"
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 lg:gap-5"
        aria-label="الأكثر مشاهدة من محتوى المنصة"
      >
        {items.map((item) => (
          <div
            key={`${item.kind}-${item.id}`}
            data-carousel-card
            className="w-[calc((100%-32px)/3)] shrink-0 snap-start sm:w-[calc((100%-40px)/3)] md:w-[280px] lg:w-[calc((100%-60px)/4)]"
          >
            <ContentCard item={item} compact />
          </div>
        ))}
      </div>

      {(items.length > 3) && (
        <div className="pointer-events-none absolute -inset-y-7 inset-x-0 hidden items-center justify-between md:flex">
          <button
            type="button"
            onClick={() => scroll("next")}
            disabled={atEnd}
            aria-label="التالي"
            className="pointer-events-auto absolute left-0 grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand-deep card-shadow transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scroll("prev")}
            disabled={atStart}
            aria-label="السابق"
            className="pointer-events-auto absolute right-0 grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand-deep card-shadow transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
