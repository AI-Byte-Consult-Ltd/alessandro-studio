/*
 * Our own visitor counter, without cookies (n8n workflow "[81 SHOP] Alessandro Studio Visits",
 * rules in server/visits.sql). The owner sees the numbers in /admin/, section "Статистика".
 * Website only: the Android app sends nothing, as its Data safety form in Google Play says.
 */
import { Capacitor } from "@capacitor/core";
import { VISITS_API } from "@/data/shop";

/** Set by the admin panel after sign-in, so the owner's own visits are left out of the numbers. */
export const OWN_KEY = "alessandro-studio-own";

type Kind = "view" | "product" | "cart" | "checkout";

const enabled = () => location.hostname === "alessandro-studio.eu" && !Capacitor.isNativePlatform() && !navigator.webdriver;

const isOwn = () => {
  try {
    return localStorage.getItem(OWN_KEY) === "1";
  } catch {
    return false;
  }
};

const device = () => {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  return /Mobi|iPhone|Android/i.test(ua) ? "mobile" : "desktop";
};

/** Where the visit came from: ?utm_source=... or the site with the link. */
const source = () => {
  const utm = new URLSearchParams(location.search).get("utm_source");
  if (utm) return utm.toLowerCase();
  try {
    const host = new URL(document.referrer).hostname;
    if (host && host !== location.hostname) return host;
  } catch {
    /* no referrer */
  }
  return "direct";
};

let landed = false;

export const track = (kind: Kind, product = "") => {
  if (!enabled()) return;
  const ref = kind === "view" && !landed ? source() : "";
  if (kind === "view") landed = true;
  const body = JSON.stringify({
    action: "hit",
    kind,
    product,
    ref,
    path: location.pathname,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    lang: navigator.language,
    device: device(),
    own: isOwn(),
  });
  try {
    // text/plain needs no CORS preflight; the counter must never slow the shop down or break it.
    if (!navigator.sendBeacon?.(VISITS_API, body)) void fetch(VISITS_API, { method: "POST", body, keepalive: true }).catch(() => undefined);
  } catch {
    /* not counted */
  }
};
