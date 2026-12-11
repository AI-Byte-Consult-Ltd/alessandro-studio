import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import HeroFigures from "@/components/HeroFigures";

// Hero banners (owner's word 11.12.2026): the "3 + 1" promo, then a few seconds later "Choose your size", in a loop.
const SLIDE_MS = 7000;

/** "Choose your size": the same figure in 15 cm (centre) with 10 cm and 5 cm at its sides looking up at it. */
const SizeBanner = () => {
  const { t } = useLanguage();
  const fig = (cls: string) => <img src="/hero/snowman.webp" width={377} height={440} alt="" className={`fig size-fig ${cls}`} draggable={false} />;
  const label = (cm: number, eur: number) => (
    <span className="size-label">
      {cm} {t.cm} · €{eur}
    </span>
  );
  return (
    <>
      <div className="hero-stage !mb-10" aria-hidden="true">
        <div className="hero-ground" />
        <div className="size-figs">
          <div className="size-col">
            {fig("size-10")}
            {label(10, 10)}
          </div>
          <div className="size-col">
            {fig("size-15")}
            {label(15, 15)}
          </div>
          <div className="size-col">
            {fig("size-5")}
            {label(5, 5)}
          </div>
        </div>
      </div>
      <div className="space-y-1">
        <p className="font-festive text-3xl text-gold sm:text-4xl">{t.sizeTitle}</p>
        <p className="text-sm text-white/85 sm:text-base">{t.sizeText}</p>
      </div>
    </>
  );
};

const PromoBanner = () => {
  const { t } = useLanguage();
  return (
    <>
      <HeroFigures />
      <div className="space-y-1">
        <p className="font-festive text-3xl text-gold sm:text-4xl">{t.promoTitle}</p>
        <p className="text-sm text-white/85 sm:text-base">{t.promoText}</p>
      </div>
    </>
  );
};

const HeroSlider = () => {
  const { t } = useLanguage();
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => {
      setI((x) => (x + 1) % 2);
      setRound((r) => r + 1);
    }, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [i, paused]);

  const go = (n: number) => {
    setI(n);
    setRound((r) => r + 1);
  };

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <div className="hero-slides">
        {/* The active slide is re-mounted on every turn so its animations (the running figure) play again. */}
        <div className={`hero-slide space-y-4 ${i === 0 ? "is-on" : ""}`} aria-hidden={i !== 0}>
          <PromoBanner key={i === 0 ? round : "idle"} />
        </div>
        <div className={`hero-slide space-y-4 ${i === 1 ? "is-on" : ""}`} aria-hidden={i !== 1}>
          <SizeBanner key={i === 1 ? round : "idle"} />
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[t.promoTitle, t.sizeTitle].map((label, n) => (
          <button
            key={n}
            onClick={() => go(n)}
            className={`h-2.5 rounded-full transition-all ${i === n ? "w-7 bg-gold" : "w-2.5 bg-white/40 hover:bg-white/70"}`}
            aria-label={label}
            aria-current={i === n}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
