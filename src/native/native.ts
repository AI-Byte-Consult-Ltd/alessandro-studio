/*
 * The native shell around the shop (Capacitor app for Google Play).
 * Everything here is a no-op on the website.
 *  - links to alessandro-studio.eu stay in the app, other sites (Revolut payment page,
 *    aibyteconsult.com, mail apps) open outside it; the payment page opens in a Custom Tab,
 *    where Google Pay and saved cards work;
 *  - the Android back button closes an open dialog first (cart, product, checkout), then leaves
 *    the app;
 *  - push notifications (push.ts);
 *  - status bar in the shop's dark green.
 */
import { Capacitor } from "@capacitor/core";
import { initPush } from "@/native/push";

export const isNativeApp = Capacitor.isNativePlatform();
const SITE = "https://alessandro-studio.eu";
const COLOR = "#0f2e1d";

const isOwn = (u: URL) => u.origin === location.origin || u.origin === SITE || u.hostname === "localhost";

const openExternal = async (url: string) => {
  try {
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url, toolbarColor: COLOR });
  } catch {
    location.href = url;
  }
};

/** Same page inside the app for a link to the website. */
const openOwn = (u: URL) => {
  const path = `${u.pathname}${u.search}${u.hash}`;
  if (u.pathname.startsWith("/admin")) return void openExternal(u.href); // owner's panel: browser only
  if (u.hash && u.pathname === "/") location.hash = u.hash;
  else if (path !== `${location.pathname}${location.search}${location.hash}`) location.href = path;
};

export async function initNative() {
  if (!isNativeApp) return;

  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented) return;
      let u: URL;
      try {
        u = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (!/^https?:$/.test(u.protocol)) return; // mailto:, tel: are handled by the system
      if (isOwn(u)) {
        if (u.origin === SITE) {
          e.preventDefault();
          openOwn(u);
        }
        return;
      }
      e.preventDefault();
      void openExternal(u.href);
    },
    { capture: true },
  );
  const winOpen = window.open.bind(window);
  window.open = ((url?: string | URL, target?: string, features?: string) => {
    if (url) {
      try {
        const u = new URL(String(url), location.href);
        if (/^https?:$/.test(u.protocol) && !isOwn(u)) {
          void openExternal(u.href);
          return null;
        }
      } catch {
        /* fall through */
      }
    }
    return winOpen(url, target, features);
  }) as typeof window.open;

  const [{ App }, { StatusBar, Style }] = await Promise.all([import("@capacitor/app"), import("@capacitor/status-bar")]);

  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
  StatusBar.setBackgroundColor({ color: COLOR }).catch(() => undefined);

  App.addListener("backButton", ({ canGoBack }) => {
    // An open Radix dialog closes on Escape, like on the website.
    if (document.querySelector('[role="dialog"][data-state="open"]')) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      return;
    }
    if (canGoBack) history.back();
    else App.minimizeApp().catch(() => App.exitApp());
  }).catch(() => undefined);

  App.addListener("appUrlOpen", ({ url }) => {
    try {
      const u = new URL(url);
      if (u.origin === SITE) openOwn(u);
    } catch {
      /* ignore */
    }
  }).catch(() => undefined);

  initPush((path) => openOwn(new URL(path, location.origin))).catch((e) => console.error("push setup:", e));
}
