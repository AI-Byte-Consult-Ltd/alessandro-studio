import { SIZES, type Size } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

/** 5 / 10 / 15 cm chips (owner's choice 11.12.2026). */
const SizePicker = ({ value, onChange, big }: { value: Size; onChange: (s: Size) => void; big?: boolean }) => {
  const { t } = useLanguage();
  return (
    <div className="flex gap-1" role="radiogroup" aria-label={t.sizeLabel}>
      {SIZES.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          onClick={() => onChange(s)}
          className={`flex-1 whitespace-nowrap rounded-full border-2 font-bold tabular-nums transition-colors ${big ? "px-3 py-1 text-sm" : "px-0.5 py-0.5 text-[11px] sm:text-xs"} ${
            value === s ? "border-pine bg-pine text-white" : "border-border bg-white hover:border-pine/50"
          }`}
        >
          {s} {t.cm}
        </button>
      ))}
    </div>
  );
};

export default SizePicker;
