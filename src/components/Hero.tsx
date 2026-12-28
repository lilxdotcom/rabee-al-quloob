import { BRAND } from "@/lib/constants";

export default function Hero() {
  return (
    <section aria-label="مقدمة منصة ربيع القلوب" className="relative w-full overflow-hidden bg-brand">
      {/* Desktop composition: 30% brand panel + 70% supplied Quran photograph with seamless blend */}
      <div className="relative hidden h-[27vh] min-h-[230px] max-h-[340px] w-full md:block">
        <picture className="absolute inset-0">
          <source srcSet={BRAND.hero} type="image/webp" />
          <img
            src={BRAND.heroFallback}
            alt="مصحف الشريف على سجادة صلاة خضراء"
            className="h-full w-full object-cover object-[42%_center]"
            fetchPriority="high"
          />
        </picture>
        <div className="hero-blend absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 flex h-full w-[30%] min-w-[280px] flex-col justify-center pr-6 sm:pr-10 lg:pr-14">
          <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-[34px]">
            {BRAND.name}
          </h1>
          <p className="quran-text mt-3 text-lg font-normal text-white sm:text-xl lg:text-[23px]">
            {BRAND.verse}
          </p>
          <p className="mt-1 text-xs font-medium text-white/80 sm:text-sm">
            {BRAND.verseReference}
          </p>
        </div>
      </div>

      {/* Mobile composition: readable green panel stacked above a fading photograph */}
      <div className="md:hidden">
        <div className="bg-brand px-5 pb-5 pt-8">
          <h1 className="text-2xl font-extrabold text-white">{BRAND.name}</h1>
          <p className="quran-text mt-3 text-lg text-white">{BRAND.verse}</p>
          <p className="mt-1 text-xs text-white/80">{BRAND.verseReference}</p>
        </div>
        <div className="relative h-[170px] w-full overflow-hidden">
          <img
            src={BRAND.hero}
            alt="مصحف الشريف على سجادة صلاة خضراء"
            className="h-full w-full object-cover object-[35%_center]"
            fetchPriority="high"
          />
          <div className="hero-blend-mobile absolute inset-0" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
