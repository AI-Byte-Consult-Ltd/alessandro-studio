// Address of each catalogue section, so a link can open one section directly
// (alessandro-studio.eu/halloween/). Also read by scripts/prerender.mjs, which
// writes a full HTML page for every path here: keep this file free of imports
// other than types.
import type { Category } from "./products";

export type CatKey = Category | "popular" | "all";

export const CATEGORY_PATHS: Record<CatKey, string> = {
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

export const pathForCat = (cat: CatKey) => `/${CATEGORY_PATHS[cat]}/`;

/** Section for a URL path such as "/halloween/" or "/halloween"; null for "/" and anything else. */
export const catFromPath = (pathname: string): CatKey | null => {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const hit = (Object.keys(CATEGORY_PATHS) as CatKey[]).find((k) => CATEGORY_PATHS[k] === slug);
  return hit ?? null;
};
