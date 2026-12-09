// Shop configuration. Prices are in EUR.
//
// SHOP_OPEN stays false until (1) the designer's commercial licence is in place,
// (2) every listed piece has a price and (3) both shipping prices are set.
// While it is false the site shows the catalogue with an honest "opening soon"
// note and no order button.

export const SHOP_OPEN = false;

export type ShippingZone = "bg" | "eu";

/** Fixed shipping per order, EUR. null = not set yet. */
export const SHIPPING: Record<ShippingZone, number | null> = {
  bg: null, // TODO(Alexander): Bulgaria
  eu: null, // TODO(Alexander): rest of the EU
};

/** Order endpoint (n8n). It recomputes the total server-side and returns the Revolut payment link. */
export const ORDER_API = "https://n8n.aibyteconsult.com/webhook/alessandro-shop-order";

export const EU_COUNTRIES = [
  "Austria", "Belgium", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France",
  "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta",
  "Netherlands", "Poland", "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden",
] as const;

/** Shop contact address; empty = hidden until Alexander gives one. */
export const CONTACT_EMAIL = "";

/** Whole euros print as "12", fractions as "12.50". */
export const fmtEur = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
