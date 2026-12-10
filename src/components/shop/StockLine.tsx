import type { Product } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import { fill } from "@/i18n";

/** Stock line under the description (owner's word 10.12.2026): In stock / Available: N / Sold Out / Coming Soon. */
const StockLine = ({ product, big = false }: { product: Product; big?: boolean }) => {
  const { t } = useLanguage();
  const size = big ? "text-sm" : "text-xs sm:text-sm";
  if (product.stock === "sold_out" || product.stock === "coming_soon") {
    const sold = product.stock === "sold_out";
    return (
      <span className={`inline-block w-fit rounded-full px-2.5 py-0.5 font-extrabold uppercase tracking-wide text-white ${sold ? "bg-holly" : "bg-pine"} ${size}`}>
        {sold ? t.soldOut : t.stockComingSoon}
      </span>
    );
  }
  if (product.stock === "available" && product.stockQty !== null)
    return <span className={`block font-bold text-pine ${size}`}>{fill(t.availableN, { n: product.stockQty })}</span>;
  if (product.stock === "in_stock") return <span className={`block font-bold text-pine ${size}`}>{t.inStock}</span>;
  return null;
};

export default StockLine;
