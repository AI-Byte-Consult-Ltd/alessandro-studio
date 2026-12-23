import { descFor } from "@/data/products";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { POPULAR, canBuy, pickSize, type Product } from "@/data/products";
import { lineKey } from "@/contexts/CartContext";
import SizePicker from "./SizePicker";
import { fmtEur } from "@/data/shop";
import StockLine from "./StockLine";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useShop } from "@/contexts/ShopContext";
import ProductArt from "./ProductArt";
import ProductDialog from "./ProductDialog";
import { track } from "@/lib/visits";

import type { CatKey } from "@/data/categoryPaths";
export type { CatKey };

const inSection = (products: Product[], cat: CatKey): Product[] => {
  if (cat === "all") return products;
  if (cat === "popular") {
    const rank = (p: Product) => (POPULAR.includes(p.id) ? POPULAR.indexOf(p.id) : POPULAR.length);
    return products.filter((p) => p.popular).sort((a, b) => rank(a) - rank(b));
  }
  return products.filter((p) => p.category === cat);
};

/** Section buttons. Since 11.12 (owner's word) they sit in the hero, in place of the old CTA button and pills. */
export const CategoryTabs = ({ cat, onPick }: { cat: CatKey; onPick: (c: CatKey) => void }) => {
  const { lang, t } = useLanguage();
  const { products, categories, catName } = useShop();
  const tab = (key: CatKey, label: string, n: number) => (
    <button
      key={key}
      onClick={() => onPick(key)}
      className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${
        cat === key ? "border-holly bg-holly text-white" : "border-white/25 bg-white/10 text-white hover:border-gold/70"
      }`}
      aria-pressed={cat === key}
    >
      {label} <span className="opacity-60">{n}</span>
    </button>
  );
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {inSection(products, "popular").length > 0 && tab("popular", t.popular, inSection(products, "popular").length)}
      {/* A section whose pieces are all hidden in the admin panel is not shown. */}
      {categories.map(({ id }) => {
        const n = inSection(products, id).length;
        return n > 0 && tab(id, catName(id, lang), n);
      })}
      {tab("all", t.all, products.length)}
    </div>
  );
};

const Catalog = ({ cat }: { cat: CatKey }) => {
  const { lang, t } = useLanguage();
  const { lines, add } = useCart();
  const { products, open, catName } = useShop();
  const [selected, setSelected] = useState<Product | null>(null);
  const [sizes, setSizes] = useState<Record<string, number>>({});

  const shown = inSection(products, cat);
  const show = (p: Product) => {
    setSelected(p);
    track("product", p.id);
  };
  const inCart = new Set(lines.map((l) => l.key));

  return (
    <section id="stalls" className="relative z-10 container mx-auto scroll-mt-40 px-4 pt-8">
      <h2 className="mb-6 text-center font-festive text-4xl text-holly">{cat === "all" ? t.all : cat === "popular" ? t.popular : catName(cat, lang)}</h2>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => {
          const orderable = open && canBuy(p);
          const { size, price } = pickSize(p, sizes[p.id]);
          const added = inCart.has(lineKey(p.id, size));
          return (
            <li key={p.id} className="card-lift flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card">
              <button onClick={() => show(p)} className="relative aspect-[4/3] text-left" aria-label={p.title}>
                <ProductArt product={p} />
                {p.images.length > 1 && (
                  <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white">
                    1/{p.images.length}
                  </span>
                )}
              </button>
              <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                <button onClick={() => show(p)} className="text-left">
                  <h3 className="break-words text-base leading-tight text-holly sm:text-lg [hyphens:auto]">{p.title}</h3>
                  {lang !== "en" && p.name[lang] !== p.title && <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{p.name[lang]}</p>}
                </button>
                <p className="line-clamp-3 whitespace-pre-line text-xs text-muted-foreground sm:text-sm">{descFor(p.description, lang) || t.kindText[p.kind]}</p>
                <StockLine product={p} />
                {p.price !== null && <SizePicker options={p.sizes} value={size} onChange={(s) => setSizes((x) => ({ ...x, [p.id]: s }))} />}
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className={`font-extrabold ${p.price === null ? "text-sm text-muted-foreground" : "text-lg"}`}>
                    {p.price === null ? t.priceSoon : fmtEur(price)}
                  </span>
                  {orderable && (
                    <button
                      onClick={() => add(p.id, size)}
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

      <ProductDialog
        product={selected}
        size={selected ? sizes[selected.id] : undefined}
        onSize={(s) => selected && setSizes((x) => ({ ...x, [selected.id]: s }))}
        onClose={() => setSelected(null)}
      />
    </section>
  );
};

export default Catalog;
