import { BRAND } from "@/lib/constants";

export default function Hero() {
  return (
    <section
      aria-label="مقدمة منصة ربيع القلوب"
      className="relative w-full overflow-hidden bg-brand"
    >
      {/* Same horizontal composition on all screens; scales down on mobile */}
      <div className="relative h-[155px] w-full sm:h-[190px] md:h-[27vh] md:min-h-[250px] md:max-h-[360px]">
        <picture className="absolute inset-0">
          <source srcSet={BRAND.hero} type="image/webp" />
          <img
            src={BRAND.heroFallback}
            alt="مصحف الشريف على سجادة صلاة خضراء"
            className="h-full w-full object-cover object-[45%_18%] md:object-[45%_22%]"
            fetchPriority="high"
          />
        </picture>
        <div className="hero-blend absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 flex h-full w-[46%] flex-col justify-center pr-3 sm:w-[42%] sm:pr-6 md:w-[30%] md:min-w-[280px] md:pr-10 md:pt-[42px] lg:pr-14">
          <h1 className="text-[13px] font-extrabold leading-tight text-white sm:text-lg md:text-2xl lg:text-[30px]">
            {BRAND.name}
          </h1>
          <p className="quran-text mt-1 text-[11px] leading-6 text-white sm:text-sm sm:leading-7 md:mt-3 md:text-xl md:leading-9 lg:text-[23px]">
            {BRAND.verse}
          </p>
          <p className="mt-0.5 text-[9px] font-medium text-white/85 sm:text-xs md:mt-1 md:text-sm">
            {BRAND.verseReference}
          </p>
        </div>
      </div>
    </section>
  );
}
