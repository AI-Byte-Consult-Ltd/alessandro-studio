import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { CATEGORIES, DESIGNER, PRODUCTS, type Category } from "@/data/products";
import { SHOP_OPEN, fmtEur } from "@/data/shop";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import ProductArt from "./ProductArt";

const Catalog = () => {
  const { lang, t } = useLanguage();
  const { lines, add } = useCart();
  const [cat, setCat] = useState<Category | "all">("christmas");

  const shown = cat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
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
        {CATEGORIES.map((c) => tab(c, t.categories[c], PRODUCTS.filter((p) => p.category === c).length))}
        {tab("all", t.all, PRODUCTS.length)}
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => {
          const orderable = SHOP_OPEN && p.price !== null;
          const added = inCart.has(p.id);
          return (
            <li key={p.id} className="card-lift flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card">
              <div className="aspect-square">
                <ProductArt product={p} />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                <h3 className="break-words text-lg leading-tight text-holly sm:text-xl [hyphens:auto]">{p.name[lang]}</h3>
                <p className="line-clamp-3 text-xs text-muted-foreground sm:text-sm">{t.kindText[p.kind]}</p>
                <p className="text-[11px] text-muted-foreground/80">
                  {t.design}: {DESIGNER.name}
                </p>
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
    </section>
  );
};

export default Catalog;
