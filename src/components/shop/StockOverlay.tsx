import type { Product } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

/** Big "Sold Out" / "Coming Soon" band over the photo (owner's word 10.12.2026). */
const StockOverlay = ({ product, big = false }: { product: Product; big?: boolean }) => {
  const { t } = useLanguage();
  if (product.stock !== "sold_out" && product.stock !== "coming_soon") return null;
  const sold = product.stock === "sold_out";
  return (
    <div className={`pointer-events-none absolute inset-0 flex items-center justify-center ${sold ? "bg-black/35" : "bg-black/20"}`}>
      <span
        className={`-rotate-6 rounded-lg border-4 border-white px-3 py-1 font-extrabold uppercase tracking-wide text-white shadow-lg ${
          sold ? "bg-holly" : "bg-pine"
        } ${big ? "text-3xl sm:text-4xl" : "text-lg sm:text-2xl"}`}
      >
        {sold ? t.soldOut : t.stockComingSoon}
      </span>
    </div>
  );
};

export default StockOverlay;
