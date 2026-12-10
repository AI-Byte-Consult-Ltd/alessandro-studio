import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { CATEGORIES, canBuy, type Category, type Product } from "@/data/products";
import { fmtEur } from "@/data/shop";
import { fill } from "@/i18n";
import StockOverlay from "./StockOverlay";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useShop } from "@/contexts/ShopContext";
import ProductArt from "./ProductArt";
import ProductDialog from "./ProductDialog";

const Catalog = () => {
  const { lang, t } = useLanguage();
  const { lines, add } = useCart();
  const { products, open } = useShop();
  const [cat, setCat] = useState<Category | "all">("christmas");
  const [selected, setSelected] = useState<Product | null>(null);

  const shown = cat === "all" ? products : products.filter((p) => p.category === cat);
  const inCart = new Set(lines.map((l) => l.product.id));

  const tab = (key: Category | "all", label: string, n: number) => (
    <button
      key={key}
      onClick={() => setCat(key)}
      className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${
        cat === key ? "border-holly bg-holly text-white" : "border-border bg-card hover:border-holly/50"
      }`}
      aria-pressed={cat === key}
    >
      {label} <span className="opacity-60">{n}</span>
    </button>
  );

  return (
    <section id="stalls" className="relative z-10 container mx-auto px-4 pt-10">
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {/* A section whose pieces are all hidden in the admin panel is not shown. */}
        {CATEGORIES.filter((c) => products.some((p) => p.category === c)).map((c) =>
          tab(c, t.categories[c], products.filter((p) => p.category === c).length),
        )}
        {tab("all", t.all, products.length)}
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => {
          const orderable = open && canBuy(p);
          const added = inCart.has(p.id);
          return (
            <li key={p.id} className="card-lift flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card">
              <button onClick={() => setSelected(p)} className="relative aspect-[4/3] text-left" aria-label={p.title}>
                <ProductArt product={p} />
                <StockOverlay product={p} />
                {p.images.length > 1 && (
                  <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white">
                    1/{p.images.length}
                  </span>
                )}
              </button>
              <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                <button onClick={() => setSelected(p)} className="text-left">
                  <h3 className="break-words text-base leading-tight text-holly sm:text-lg [hyphens:auto]">{p.title}</h3>
                  {lang !== "en" && <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{p.name[lang]}</p>}
                </button>
                <p className="line-clamp-3 whitespace-pre-line text-xs text-muted-foreground sm:text-sm">{p.description || t.kindText[p.kind]}</p>
                {p.stock === "available" && p.stockQty !== null && (
                  <p className="text-xs font-bold text-pine sm:text-sm">{fill(t.availableN, { n: p.stockQty })}</p>
                )}
                {p.stock === "in_stock" && <p className="text-xs font-bold text-pine sm:text-sm">{t.inStock}</p>}
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className={`font-extrabold ${p.price === null ? "text-sm text-muted-foreground" : "text-lg"}`}>
                    {p.price === null ? t.priceSoon : fmtEur(p.price)}
                  </span>
                  {orderable && (
                    <button
                      onClick={() => add(p.id)}
                      className={`flex h-9 items-center gap-1 rounded-full px-3 text-sm font-bold text-white ${added ? "bg-pine" : "bg-holly hover:brightness-110"}`}
                      aria-label={added ? t.added : t.add}
                      title={added ? t.added : t.add}
                    >
                      {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <ProductDialog product={selected} onClose={() => setSelected(null)} />
    </section>
  );
};

export default Catalog;
