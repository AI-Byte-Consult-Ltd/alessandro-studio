import { Gift } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

// Hero stage (owner's idea 10.12.2026): three Christmas figures stand in the snow and a fourth one runs up to them,
// the "3 + 1 mystery gift" promo. The figures are our own product photos, cut out and unchanged.
const STANDING = [
  { id: "santa", w: 354, h: 440, cls: "fig fig-a" },
  { id: "snowman", w: 377, h: 440, cls: "fig fig-b fig-tall" },
  { id: "reindeer", w: 279, h: 440, cls: "fig fig-c" },
];

const HeroFigures = () => {
  const { t } = useLanguage();

  return (
    <div className="hero-stage" aria-hidden="true">
      <div className="hero-ground" />
      <div className="hero-figs">
        {STANDING.map((f) => (
          <img key={f.id} src={`/hero/${f.id}.webp`} width={f.w} height={f.h} alt="" className={f.cls} draggable={false} />
        ))}
        <span className="fig-plus">+</span>
        <span className="fig-run">
          <span className="fig-tag">
            <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {t.giftTag}
          </span>
          <img src="/hero/gingerbread-man.webp" width={342} height={440} alt="" className="fig fig-runner" draggable={false} />
          <span className="fig-puff fig-puff-1" />
          <span className="fig-puff fig-puff-2" />
        </span>
      </div>
    </div>
  );
};

export default HeroFigures;
