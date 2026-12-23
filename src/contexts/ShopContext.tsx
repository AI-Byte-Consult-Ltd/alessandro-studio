import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CATEGORIES, PRODUCTS, addedProduct, isAdded, isBlank, type Category, type Product, type SizeOption } from "@/data/products";
import { Capacitor } from "@capacitor/core";
import { DICT, type Lang } from "@/i18n";
import { CATALOG_API, imageUrl, type ShippingZone } from "@/data/shop";

/** What the catalogue API returns (owner edits from the admin panel). */
export interface CatalogOverride {
  title: string | null;
  description: string | null;
  price: number | string | null;
  /** Final answer: hidden or deleted, or its section is deleted. */
  hidden: boolean;
  /** The owner's own switch. */
  own_hidden?: boolean;
  deleted?: boolean;
  category?: string | null;
  sizes?: { s: number; p: number }[] | null;
  popular?: boolean | null;
  images: string[];
  stock_status?: string | null;
  stock_qty?: number | null;
}
export interface CatalogCategory {
  id: string;
  name_en: string;
  name_bg: string;
  deleted: boolean;
}
export interface CatalogResponse {
  categories?: CatalogCategory[];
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

/** Valid sizes from the database, or null for the standard set. */
export const sizesOf = (o: CatalogOverride | undefined): SizeOption[] | null => {
  const list = (Array.isArray(o?.sizes) ? o.sizes : [])
    .map((x) => ({ size: Number(x?.s), price: Number(x?.p) }))
    .filter((x) => x.size > 0 && x.price > 0)
    .sort((a, b) => a.size - b.size);
  return list.length ? list : null;
};

/** The products listed in the site code plus the ones the owner added in the admin panel. */
export const allProducts = (data: CatalogResponse | null): Product[] => [
  ...PRODUCTS,
  ...Object.keys(data?.products ?? {}).filter(isAdded).map(addedProduct),
];

/** Name of a section: built-in ones are translated on the site, the owner's own come from the database. */
export const categoryName = (id: string, lang: Lang, list: CatalogCategory[]): string => {
  const own = (DICT[lang].categories as Record<string, string>)[id];
  if (own) return own;
  const c = list.find((x) => x.id === id);
  return c ? (lang === "en" ? c.name_en : c.name_bg) : "";
};

const BUILTIN: CatalogCategory[] = CATEGORIES.map((id) => ({
  id, name_en: DICT.en.categories[id], name_bg: DICT.bg.categories[id], deleted: false,
}));
/** Sections in their order, deleted ones included. */
export const allCategories = (data: CatalogResponse | null): CatalogCategory[] =>
  Array.isArray(data?.categories) && data.categories.length ? data.categories : BUILTIN;

/** Product list with the owner's edits applied. */
export const mergeCatalog = (data: CatalogResponse | null): Product[] =>
  allProducts(data).map((p) => {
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
      category: o.category || p.category,
      sizes: sizesOf(o) ?? p.sizes,
      popular: o.popular ?? p.popular,
      images: Array.isArray(o.images) && o.images.length ? o.images.map(imageUrl) : p.images,
      ...stockOf(o),
    };
  });

interface ShopContextType {
  /** Products visible in the shop (hidden ones removed). */
  products: Product[];
  /** Sections in their order, without deleted ones. */
  categories: CatalogCategory[];
  catName: (id: Category, lang: Lang) => string;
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
    const load = () =>
      fetch(CATALOG_API, { cache: "no-cache" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && typeof d === "object" && setData(d as CatalogResponse))
        .catch(() => {
          /* keep the catalogue shown now */
        })
        .finally(() => alive && setLoaded(true));
    void load();
    // The Android app can stay in memory for days: read sizes and prices again when it is reopened.
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    const native = Capacitor.isNativePlatform();
    if (native) document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      if (native) document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const value = useMemo<ShopContextType>(() => {
    const s = data?.settings ?? {};
    const shipping = { bg: num(s.shipping_bg), eu: num(s.shipping_eu) };
    const all = allCategories(data);
    const email = String(s.contact_email ?? "").trim();
    return {
      products: mergeCatalog(data).filter((p) => !p.hidden),
      categories: all.filter((c) => !c.deleted),
      catName: (id, lang) => categoryName(id, lang, all),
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
