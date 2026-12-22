import { useState } from "react";
import { Gift, Minus, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { fmtEur } from "@/data/shop";
import { maxQty } from "@/data/products";
import Checkout from "./Checkout";
import { fill } from "@/i18n";
import { track } from "@/lib/visits";

const CartSheet = () => {
  const { lines, subtotal, gifts, toNextGift, setQty, open, setOpen } = useCart();
  const { lang, t } = useLanguage();
  const [step, setStep] = useState<"cart" | "checkout">("cart");

  const close = (o: boolean) => {
    setOpen(o);
    if (!o) setStep("cart");
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto">
        {step === "cart" ? (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-festive text-3xl text-holly">{t.basket}</DialogTitle>
              <DialogDescription className="sr-only">{t.basket}</DialogDescription>
            </DialogHeader>
            {lines.length === 0 ? (
              <p className="text-muted-foreground">{t.basketEmpty}</p>
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {lines.map(({ key, product, size, qty, price }) => (
                    <li key={key} className="flex items-center gap-3 py-3">
                      <span className="flex-1 font-semibold">
                        {product.name[lang]}
                        <span className="ml-1 text-sm font-normal text-muted-foreground">
                          · {size} {t.cm}
                        </span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button className="rounded-full border p-1" onClick={() => setQty(key, qty - 1)} aria-label="−">
                          {qty === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                        </button>
                        <span className="w-6 text-center tabular-nums">{qty}</span>
                        <button className="rounded-full border p-1 disabled:opacity-30" disabled={qty >= maxQty(product, 20)} onClick={() => setQty(key, qty + 1)} aria-label="+">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="w-16 text-right tabular-nums">{fmtEur(price * qty)}</span>
                    </li>
                  ))}
                  {gifts > 0 && (
                    <li className="flex items-center gap-3 py-3 text-holly">
                      <Gift className="h-5 w-5 shrink-0" />
                      <span className="flex-1 font-semibold">{t.giftLine}</span>
                      <span className="w-6 text-center tabular-nums">{gifts}</span>
                      <span className="w-16 text-right font-bold">{t.giftFree}</span>
                    </li>
                  )}
                </ul>
                {toNextGift > 0 && (
                  <p className="flex items-start gap-2 rounded-xl bg-gold/15 px-3 py-2 text-sm font-semibold text-pine-dark">
                    <Gift className="mt-0.5 h-4 w-4 shrink-0 text-holly" /> {fill(gifts > 0 ? t.giftHintNext : t.giftHint, { n: toNextGift })}
                  </p>
                )}
                <div className="flex justify-between font-bold">
                  <span>{t.subtotal}</span>
                  <span>{fmtEur(subtotal)}</span>
                </div>
                <Button size="lg" className="w-full rounded-full bg-holly text-white hover:bg-holly/90" onClick={() => { setStep("checkout"); track("checkout"); }}>
                  {t.checkout}
                </Button>
              </>
            )}
          </div>
        ) : (
          <Checkout onDone={() => close(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CartSheet;
