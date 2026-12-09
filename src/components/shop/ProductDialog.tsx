import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DESIGNER, type Product } from "@/data/products";
import { fmtEur } from "@/data/shop";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useShop } from "@/contexts/ShopContext";
import ProductArt from "./ProductArt";

/** Product card opened large: all photos and the full description. */
const ProductDialog = ({ product, onClose }: { product: Product | null; onClose: () => void }) => {
  const { lang, t } = useLanguage();
  const { lines, add } = useCart();
  const { open } = useShop();
  const [i, setI] = useState(0);

  useEffect(() => setI(0), [product?.id]);

  if (!product) return null;
  const photos = product.images;
  const added = lines.some((l) => l.product.id === product.id);
  const orderable = open && product.price !== null;

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6 text-xl leading-tight text-holly">{product.title}</DialogTitle>
          <DialogDescription className="sr-only">{product.name[lang]}</DialogDescription>
        </DialogHeader>
        <div className="overflow-hidden rounded-2xl border-2 border-border">
          <div className="aspect-square">
            <ProductArt product={product} src={photos[i]} />
          </div>
        </div>
        {photos.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((src, n) => (
              <button
                key={src}
                onClick={() => setI(n)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${n === i ? "border-holly" : "border-border"}`}
                aria-label={`${n + 1}/${photos.length}`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        {lang !== "en" && <p className="font-semibold text-muted-foreground">{product.name[lang]}</p>}
        <p className="whitespace-pre-line text-sm">{product.description || t.kindText[product.kind]}</p>
        <p className="text-xs text-muted-foreground">
          {t.design}:{" "}
          <a href={DESIGNER.url} target="_blank" rel="noopener noreferrer" className="underline">
            {DESIGNER.name}
          </a>
        </p>
        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <span className={`font-extrabold ${product.price === null ? "text-muted-foreground" : "text-2xl"}`}>
            {product.price === null ? t.priceSoon : fmtEur(product.price)}
          </span>
          {orderable && (
            <button
              onClick={() => add(product.id)}
              className={`flex h-10 items-center gap-2 rounded-full px-5 font-bold text-white ${added ? "bg-pine" : "bg-holly hover:brightness-110"}`}
            >
              {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {added ? t.added : t.add}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDialog;
