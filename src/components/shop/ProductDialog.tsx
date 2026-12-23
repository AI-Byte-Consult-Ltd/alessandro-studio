import { descFor } from "@/data/products";
import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canBuy, isVideo, pickSize, posterOf, type Product } from "@/data/products";
import { lineKey } from "@/contexts/CartContext";
import SizePicker from "./SizePicker";
import { fmtEur } from "@/data/shop";
import StockLine from "./StockLine";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useShop } from "@/contexts/ShopContext";
import ProductArt from "./ProductArt";

/** Product card opened large: all photos and the full description. */
const ProductDialog = ({
  product,
  size: wanted,
  onSize,
  onClose,
}: {
  product: Product | null;
  /** Chosen size; undefined = the default one. */
  size: number | undefined;
  onSize: (s: number) => void;
  onClose: () => void;
}) => {
  const { lang, t } = useLanguage();
  const { lines, add } = useCart();
  const { open } = useShop();
  const [i, setI] = useState(0);

  useEffect(() => setI(0), [product?.id]);

  if (!product) return null;
  const { size, price } = pickSize(product, wanted);
  const photos = product.images;
  const added = lines.some((l) => l.key === lineKey(product.id, size));
  const orderable = open && canBuy(product);

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      {/* Fits the screen on any phone: the photo shrinks to the space left, nothing scrolls. */}
      <DialogContent className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-2xl flex-col gap-3 overflow-hidden rounded-2xl p-4 sm:p-6">
        <DialogHeader className="shrink-0 text-left">
          <DialogTitle className="pr-6 text-lg leading-tight text-holly sm:text-xl">{product.title}</DialogTitle>
          <DialogDescription className="sr-only">{product.name[lang]}</DialogDescription>
        </DialogHeader>
        <div className="relative aspect-[4/3] min-h-0 w-full shrink overflow-hidden rounded-2xl border-2 border-border">
          <ProductArt product={product} src={photos[i]} />
        </div>
        {photos.length > 1 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto">
            {photos.map((src, n) => (
              <button
                key={src}
                onClick={() => setI(n)}
                className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 ${n === i ? "border-holly" : "border-border"}`}
                aria-label={`${n + 1}/${photos.length}`}
              >
                {isVideo(src) ? (
                  <span className="relative block h-full w-full">
                    <img src={posterOf(src)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-lg text-white">▶</span>
                  </span>
                ) : (
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                )}
              </button>
            ))}
          </div>
        )}
        <div className="shrink-0 space-y-1">
          {lang !== "en" && product.name[lang] !== product.title && <p className="text-sm font-semibold text-muted-foreground">{product.name[lang]}</p>}
          <p className="line-clamp-3 whitespace-pre-line text-sm sm:line-clamp-none">{descFor(product.description, lang) || t.kindText[product.kind]}</p>
        </div>
        {product.price !== null && (
          <div className="shrink-0">
            <SizePicker options={product.sizes} value={size} onChange={onSize} big />
          </div>
        )}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t pt-3">
          <span className="flex flex-col">
            <span className={`font-extrabold ${product.price === null ? "text-muted-foreground" : "text-2xl"}`}>
              {product.price === null ? t.priceSoon : fmtEur(price)}
            </span>
            <StockLine product={product} big />
          </span>
          {orderable && (
            <button
              onClick={() => add(product.id, size)}
              className={`flex h-11 items-center gap-2 rounded-full px-5 font-bold text-white ${added ? "bg-pine" : "bg-holly hover:brightness-110"}`}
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
