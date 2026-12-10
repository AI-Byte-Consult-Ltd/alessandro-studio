import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PROMO_EVERY, canBuy, maxQty, promoCount, type Product } from "@/data/products";
import { useShop } from "@/contexts/ShopContext";

export interface CartLine {
  product: Product;
  qty: number;
}

interface CartContextType {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** Free mystery gifts earned (3 Christmas pieces = 1 gift). */
  gifts: number;
  /** Christmas pieces still missing for the next gift (0 when none are in the basket). */
  toNextGift: number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (o: boolean) => void;
}

const STORAGE_KEY = "alessandro-studio-cart";
const MAX_QTY = 20;
const CartContext = createContext<CartContextType | undefined>(undefined);

const load = (): Record<string, number> => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Record<string, number>>(load);
  const [open, setOpen] = useState(false);
  const { products } = useShop();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, qty]) => {
          const product = products.find((p) => p.id === id);
          return { product, qty: product ? Math.min(qty, maxQty(product, MAX_QTY)) : 0 };
        })
        // Drop pieces that are gone, have no price, are sold out or coming soon.
        .filter((l): l is CartLine => !!l.product && canBuy(l.product) && l.qty > 0),
    [items, products],
  );

  const cap = (id: string) => {
    const p = products.find((x) => x.id === id);
    return p ? maxQty(p, MAX_QTY) : MAX_QTY;
  };

  const xmas = promoCount(lines);
  const value: CartContextType = {
    lines,
    gifts: Math.floor(xmas / PROMO_EVERY),
    toNextGift: xmas % PROMO_EVERY === 0 ? 0 : PROMO_EVERY - (xmas % PROMO_EVERY),
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * (l.product.price ?? 0), 0),
    add: (id) => setItems((c) => ({ ...c, [id]: Math.min(cap(id), (c[id] ?? 0) + 1) })),
    setQty: (id, qty) =>
      setItems((c) => {
        const next = { ...c };
        if (qty <= 0) delete next[id];
        else next[id] = Math.min(cap(id), qty);
        return next;
      }),
    clear: () => setItems({}),
    open,
    setOpen,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
};
