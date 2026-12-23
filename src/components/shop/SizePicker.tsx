import type { SizeOption } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

/** One chip per size of the product (5 / 10 / 15 cm unless changed in the admin panel). */
const SizePicker = ({ options, value, onChange, big }: { options: SizeOption[]; value: number; onChange: (s: number) => void; big?: boolean }) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={t.sizeLabel}>
      {options.map(({ size: s }) => (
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
