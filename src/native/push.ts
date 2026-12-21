/*
 * Push notifications of the Android app (Firebase Cloud Messaging): shop news such as new figures
 * and holiday offers. The phone's token and language are saved by the n8n workflow
 * "[80 SHOP] Alessandro Studio Push"; the owner sends a push from that workflow's form.
 * Nothing is registered until the customer allows notifications; when they switch them off in
 * Android settings, the token is removed on the next start.
 */
import { Capacitor } from "@capacitor/core";
import { PUSH_API } from "@/data/shop";

const TOKEN_KEY = "alessandro-studio-push-token";
const CHANNEL_ID = "news";

/** iOS needs an APNs key first, so pushes are Android only. */
const pushSupported = Capacitor.getPlatform() === "android";

const read = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const write = (value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(TOKEN_KEY);
    else localStorage.setItem(TOKEN_KEY, value);
  } catch {
    /* storage unavailable: the phone registers again on the next start */
  }
};

const send = async (action: "register" | "unregister", token: string) => {
  const r = await fetch(PUSH_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token, lang: document.documentElement.lang || "en" }),
  });
  if (!r.ok) throw new Error(`push ${action}: ${r.status}`);
};

const saveToken = (token: string) =>
  send("register", token)
    .then(() => write(token))
    .catch((e) => console.error(e));

/** The language was changed in the shop: pushes follow it. */
export const syncPushLanguage = () => {
  if (!pushSupported) return;
  const token = read();
  if (token) void saveToken(token);
};

/** Called once per app start. `open` shows a page of the shop inside the app. */
export async function initPush(open: (path: string) => void) {
  if (!pushSupported) return;
  const { PushNotifications } = await import("@capacitor/push-notifications");
  await PushNotifications.addListener("registration", ({ value }) => void saveToken(value));
  await PushNotifications.addListener("registrationError", ({ error }) => console.error("push registration:", error));
  await PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
    const path = (notification.data as { path?: unknown } | undefined)?.path;
    if (typeof path === "string" && /^\/(?!\/)/.test(path)) open(path);
  });
  await PushNotifications.createChannel({ id: CHANNEL_ID, name: "Alessandro Studio", importance: 4, visibility: 1, lightColor: "#f0b446" });

  let { receive } = await PushNotifications.checkPermissions();
  if (receive === "prompt" || receive === "prompt-with-rationale") ({ receive } = await PushNotifications.requestPermissions());
  if (receive === "granted") {
    await PushNotifications.register();
    return;
  }
  const token = read();
  if (token) await send("unregister", token).then(() => write(null), (e) => console.error(e));
}
