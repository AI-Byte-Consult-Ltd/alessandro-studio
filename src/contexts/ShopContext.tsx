import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PRODUCTS, isBlank, type Product } from "@/data/products";
import { CATALOG_API, imageUrl, type ShippingZone } from "@/data/shop";

/** What the catalogue API returns (owner edits from the admin panel). */
export interface CatalogOverride {
  title: string | null;
  description: string | null;
  price: number | string | null;
  hidden: boolean;
  images: string[];
  stock_status?: string | null;
  stock_qty?: number | null;
}
export interface CatalogResponse {
  products: Record<string, CatalogOverride>;
  settings: Record<string, string>;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const stockOf = (o: CatalogOverride): Pick<Product, "stock" | "stockQty"> => {
  const s = o.stock_status;
  if (s === "sold_out" || s === "coming_soon" || s === "in_stock") return { stock: s, stockQty: null };
  if (s === "available") {
    const q = num(o.stock_qty);
    return q !== null && q <= 0 ? { stock: "sold_out", stockQty: 0 } : { stock: "available", stockQty: q };
  }
  return { stock: "", stockQty: null };
};

/** Static product list with the owner's edits applied. Also used by the admin panel. */
export const mergeCatalog = (data: CatalogResponse | null): Product[] =>
  PRODUCTS.map((p) => {
    const o = data?.products?.[p.id];
    if (!o) return p;
    const title = o.title?.trim() || p.title;
    return {
      ...p,
      title,
      // A piece filled in by the owner has one name for all languages.
      name: isBlank(p) && title ? { en: title, bg: title, ru: title } : p.name,
      description: o.description?.trim() || "",
      price: num(o.price),
      hidden: !!o.hidden,
      images: Array.isArray(o.images) && o.images.length ? o.images.map(imageUrl) : p.images,
      ...stockOf(o),
    };
  });

interface ShopContextType {
  /** Products visible in the shop (hidden ones removed). */
  products: Product[];
  shipping: Record<ShippingZone, number | null>;
  /** Orders are accepted: the owner switched the shop on and Bulgaria shipping is set. */
  open: boolean;
  contactEmail: string;
  loaded: boolean;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(CATALOG_API, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && typeof d === "object" && setData(d as CatalogResponse))
      .catch(() => {
        /* keep the static catalogue */
      })
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<ShopContextType>(() => {
    const s = data?.settings ?? {};
    const shipping = { bg: num(s.shipping_bg), eu: num(s.shipping_eu) };
    const email = String(s.contact_email ?? "").trim();
    return {
      products: mergeCatalog(data).filter((p) => !p.hidden),
      shipping,
      // Bulgaria is required; the EU zone can stay "coming soon" (not orderable) while its price is unset.
      open: s.shop_open === "true" && shipping.bg !== null,
      contactEmail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "",
      loaded,
    };
  }, [data, loaded]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within a ShopProvider");
  return ctx;
};
