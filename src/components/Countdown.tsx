import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

// Countdown to Christmas (owner's idea 10.12.2026): split-flap digits like the old airport boards,
// each digit sits on a snowflake-shaped tile over a field of snowflakes.
// Christmas Day starts at 00:00 Sofia time (UTC+2 in December).
const TARGET = Date.UTC(2026, 11, 24, 22, 0, 0);

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};

/** Snowflake outline drawn behind each flap: six arms with side branches. */
const FlakeShape = () => (
  <svg viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" fill="none">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="0" x2="0" y2="-47" />
          <line x1="0" y1="-30" x2="-11" y2="-41" />
          <line x1="0" y1="-30" x2="11" y2="-41" />
          <line x1="0" y1="-18" x2="-8" y2="-26" />
          <line x1="0" y1="-18" x2="8" y2="-26" />
        </g>
      ))}
    </g>
  </svg>
);

/** One split-flap digit. When the value changes the upper flap falls over and the new lower half unfolds. */
const Flap = ({ value, small }: { value: string; small?: boolean }) => {
  const prev = useRef(value);
  const [flip, setFlip] = useState<{ from: string; to: string; key: number } | null>(null);

  useEffect(() => {
    if (prev.current !== value) {
      setFlip({ from: prev.current, to: value, key: Date.now() });
      prev.current = value;
      const id = window.setTimeout(() => setFlip(null), 650);
      return () => window.clearTimeout(id);
    }
  }, [value]);

  const half = (digit: string, part: "top" | "bottom", extra = "") => (
    <span className={`flap-half ${part === "top" ? "flap-top" : "flap-bottom"} ${extra}`}>
      <span className="flap-digit">{digit}</span>
    </span>
  );

  return (
    <span className={small ? "flap-tile flap-sm" : "flap-tile"}>
      <span className="text-sky-100/90"><FlakeShape /></span>
      <span className="flap-card">
        {half(value, "top")}
        {half(flip ? flip.from : value, "bottom")}
        {flip && (
          <span key={flip.key}>
            {half(flip.from, "top", "flap-fall")}
            {half(flip.to, "bottom", "flap-rise")}
          </span>
        )}
        <span className="flap-hinge" />
      </span>
    </span>
  );
};

const Group = ({ n, label, small }: { n: number; label: string; small?: boolean }) => (
  <div className={small ? "flex flex-col items-center gap-0.5" : "flex flex-col items-center gap-2"}>
    <div className={small ? "flex gap-px" : "flex gap-0.5 sm:gap-1.5"}>
      {String(n).padStart(2, "0").split("").map((c, i) => (
        <Flap key={i} value={c} small={small} />
      ))}
    </div>
    <span
      className={
        small
          ? "text-[8px] font-bold uppercase leading-none tracking-[0.15em] text-sky-100/75"
          : "text-[10px] font-bold uppercase tracking-[0.2em] text-sky-100/80 sm:text-xs"
      }
    >
      {label}
    </span>
  </div>
);

const useNow = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

/** Compact countdown for the site header (owner's word 10.12: top of the page, centred, left of the language switch). */
export const HeaderCountdown = ({ className = "" }: { className?: string }) => {
  const { t } = useLanguage();
  const left = TARGET - useNow();
  if (left <= 0) return <p className={`font-festive text-lg text-gold ${className}`}>{t.merryChristmas}</p>;
  const p = parts(left);
  return (
    <div className={`items-center gap-2 ${className}`} role="timer" aria-live="off" aria-label={t.countdownTitle} title={t.countdownTitle}>
      <span className="hidden font-festive text-base leading-tight text-gold xl:block">{t.countdownTitle}</span>
      <div className="flex items-start gap-1.5">
        <Group n={p.d} label={t.cdDays} small />
        <Group n={p.h} label={t.cdHours} small />
        <Group n={p.m} label={t.cdMinutes} small />
        <Group n={p.s} label={t.cdSeconds} small />
      </div>
    </div>
  );
};

const Countdown = () => {
  const { t } = useLanguage();
  const left = TARGET - useNow();
  const p = parts(left);

  return (
    <section className="countdown relative z-10 overflow-hidden py-10 text-center text-white" aria-label={t.countdownTitle}>
      <div className="countdown-flakes" aria-hidden="true" />
      <div className="container relative mx-auto max-w-3xl px-2">
        <p className="mb-5 font-festive text-3xl text-gold sm:text-4xl">{left > 0 ? t.countdownTitle : t.merryChristmas}</p>
        {left > 0 && (
          <div className="flex items-start justify-center gap-2 sm:gap-6" role="timer" aria-live="off">
            <Group n={p.d} label={t.cdDays} />
            <Group n={p.h} label={t.cdHours} />
            <Group n={p.m} label={t.cdMinutes} />
            <Group n={p.s} label={t.cdSeconds} />
          </div>
        )}
        <p className="mt-5 text-sm text-white/75">{t.countdownNote}</p>
      </div>
    </section>
  );
};

export default Countdown;
