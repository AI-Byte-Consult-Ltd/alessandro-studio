import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PROMO_EVERY, canBuy, maxQty, promoCount, type Product } from "@/data/products";
import { useShop } from "@/contexts/ShopContext";
import { track } from "@/lib/visits";

export interface CartLine {
  /** "<product id>|<size>" */
  key: string;
  product: Product;
  size: number;
  qty: number;
  price: number;
}

interface CartContextType {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** Free mystery gifts earned (3 Christmas pieces = 1 gift). */
  gifts: number;
  /** Christmas pieces still missing for the next gift (0 when none are in the basket). */
  toNextGift: number;
  add: (id: string, size: number) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (o: boolean) => void;
}

// v2 (11.12.2026): items are kept per size. The old basket (one price per figure) is not carried over.
const STORAGE_KEY = "alessandro-studio-cart-v2";
const MAX_QTY = 20;
const CartContext = createContext<CartContextType | undefined>(undefined);

export const lineKey = (id: string, size: number) => `${id}|${size}`;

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
        .map(([key, qty]) => {
          const [id, s] = key.split("|");
          const size = Number(s);
          const product = products.find((p) => p.id === id);
          return { key, product, size, price: product?.sizes.find((x) => x.size === size)?.price, qty: product ? Math.min(qty, maxQty(product, MAX_QTY)) : 0 };
        })
        // Drop pieces that are gone, whose size is gone, are not for sale, are sold out or coming soon.
        .filter((l): l is CartLine => !!l.product && l.price !== undefined && canBuy(l.product) && l.qty > 0),
    [items, products],
  );

  const cap = (key: string) => {
    const p = products.find((x) => x.id === key.split("|")[0]);
    return p ? maxQty(p, MAX_QTY) : MAX_QTY;
  };

  const xmas = promoCount(lines);
  const value: CartContextType = {
    lines,
    gifts: Math.floor(xmas / PROMO_EVERY),
    toNextGift: xmas % PROMO_EVERY === 0 ? 0 : PROMO_EVERY - (xmas % PROMO_EVERY),
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
    add: (id, size) => {
      const key = lineKey(id, size);
      track("cart", id);
      setItems((c) => ({ ...c, [key]: Math.min(cap(key), (c[key] ?? 0) + 1) }));
    },
    setQty: (key, qty) =>
      setItems((c) => {
        const next = { ...c };
        if (qty <= 0) delete next[key];
        else next[key] = Math.min(cap(key), qty);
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
