// Address of each catalogue section, so a link can open one section directly
// (alessandro-studio.eu/halloween/). Also read by scripts/prerender.mjs, which
// writes a full HTML page for every path here: keep this file free of imports
// other than types.
import type { BuiltinCategory, Category } from "./products";

export type CatKey = Category | "popular" | "all";

export const CATEGORY_PATHS: Record<BuiltinCategory | "popular" | "all", string> = {
  popular: "popular",
  christmas: "christmas",
  winter: "winter-forest",
  autumn: "autumn",
  halloween: "halloween",
  animals: "animals",
  heroes: "heroes",
  decor: "sculptures",
  gifts: "small-gifts",
  all: "all",
};

/** A section added in the admin panel has no page of its own on the server, so it opens as "/?c=<id>". */
export const pathForCat = (cat: CatKey) => {
  const slug = (CATEGORY_PATHS as Record<string, string>)[cat];
  return slug ? `/${slug}/` : `/?c=${encodeURIComponent(cat)}`;
};

/** Section for an address such as "/halloween/", "/halloween" or "/?c=cars"; null for "/" and anything else. */
export const catFromUrl = ({ pathname, search }: { pathname: string; search: string }): CatKey | null => {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  if (!slug) return new URLSearchParams(search).get("c") || null;
  return Object.entries(CATEGORY_PATHS).find(([, path]) => path === slug)?.[0] ?? null;
};
