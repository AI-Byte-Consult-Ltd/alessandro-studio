// Shop configuration. Prices are in EUR.
//
// Prices, shipping, the "shop open" switch and the contact e-mail are set by the owner in
// https://alessandro-studio.eu/admin/ and served by CATALOG_API (n8n workflow
// "[77 SHOP] Alessandro Studio Admin"). The order endpoint re-reads the same data, so the
// site cannot be used to change a price. While the shop is closed the site shows the
// catalogue with an honest "opening soon" note and no order button.

export type ShippingZone = "bg" | "eu";

const N8N = "https://n8n.aibyteconsult.com/webhook";

/** Public catalogue overrides + shop settings. */
export const CATALOG_API = `${N8N}/alessandro-catalog`;
/** Product photo by id. */
export const imageUrl = (id: string) => `${N8N}/alessandro-img?id=${encodeURIComponent(id)}`;
/** Admin API (password login, edits). */
export const ADMIN_API = `${N8N}/alessandro-admin`;

/** Sections, products, sizes and photos in the admin panel (n8n [82 SHOP], rules in server/catalog.sql). */
export const CATALOG_ADMIN_API = `${N8N}/alessandro-catalog-admin`;

/** Order endpoint (n8n). It recomputes the total server-side and returns the Revolut payment link. */
export const ORDER_API = `${N8N}/alessandro-shop-order`;

/** Ideas and wishes from the form at the bottom of the page, e-mailed to the owner (n8n). */
export const FEEDBACK_API = `${N8N}/alessandro-feedback`;

/** Saves the phone for push notifications of the Android app (n8n). */
export const PUSH_API = `${N8N}/alessandro-push`;

/** Visitor counter without cookies, and its numbers for the admin panel (n8n). */
export const VISITS_API = `${N8N}/alessandro-visits`;

export const EU_COUNTRIES = [
  "Austria", "Belgium", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France",
  "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta",
  "Netherlands", "Poland", "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden",
] as const;

/** Whole euros print as "12", fractions as "12.50". */
export const fmtEur = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
