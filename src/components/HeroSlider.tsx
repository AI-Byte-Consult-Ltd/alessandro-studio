import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import HeroFigures from "@/components/HeroFigures";

// Hero banners: the new figure first for 3 s (owner's word 13.12.2026), then the "3 + 1" promo and
// "Choose your size" (11.12.2026), 7 s each, in a loop.
const SLIDE_MS = [3000, 7000, 7000];

/** New figure: drops in, shakes its moving eyes, with a "New" badge. */
const NewBanner = ({ onClick }: { onClick?: () => void }) => {
  const { t } = useLanguage();
  return (
    <button type="button" onClick={onClick} className="block w-full cursor-pointer space-y-4">
      <div className="hero-stage" aria-hidden="true">
        <div className="hero-ground" />
        <div className="new-glow" />
        <img src="/hero/doom.webp" width={491} height={700} alt="" className="new-fig" draggable={false} />
        <span className="new-badge">{t.newBadge}</span>
      </div>
      <div className="space-y-1.5">
        <p className="font-festive text-3xl text-gold sm:text-4xl">{t.newTitle}</p>
        <p>
          <span className="new-eyes text-sm sm:text-base">{t.newEyes}</span>
        </p>
        <p className="text-sm text-white/85 sm:text-base">{t.newText}</p>
      </div>
    </button>
  );
};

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

const HeroSlider = ({ onNew }: { onNew?: () => void }) => {
  const { t } = useLanguage();
  const [i, setI] = useState(0);
  // Each slide re-mounts (replaying its animation) only when it becomes the active one, not when it fades out.
  const [rounds, setRounds] = useState([0, 0, 0]);
  const bump = (n: number) => setRounds((r) => r.map((v, k) => (k === n ? v + 1 : v)));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => {
      const next = (i + 1) % SLIDE_MS.length;
      setI(next);
      bump(next);
    }, SLIDE_MS[i]);
    return () => window.clearTimeout(id);
  }, [i, paused]);

  const go = (n: number) => {
    setI(n);
    bump(n);
  };

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <div className="hero-slides">
        {/* The active slide is re-mounted on every turn so its animations (the running figure) play again. */}
        <div className={`hero-slide space-y-4 ${i === 0 ? "is-on" : ""}`} aria-hidden={i !== 0}>
          <NewBanner key={rounds[0]} onClick={onNew} />
        </div>
        <div className={`hero-slide space-y-4 ${i === 1 ? "is-on" : ""}`} aria-hidden={i !== 1}>
          <PromoBanner key={rounds[1]} />
        </div>
        <div className={`hero-slide space-y-4 ${i === 2 ? "is-on" : ""}`} aria-hidden={i !== 2}>
          <SizeBanner key={rounds[2]} />
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[t.newTitle, t.promoTitle, t.sizeTitle].map((label, n) => (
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
