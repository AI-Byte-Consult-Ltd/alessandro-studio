import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Alessandro Studio Android app for Google Play (Capacitor 8).
 * The shop files ship inside the app (webDir); catalogue, photos and orders come from the n8n
 * webhooks through native HTTP (CapacitorHttp), so no CORS rule is needed for the app's origin.
 *
 * Payments: the shop sells physical goods (printed figures sent by BOX NOW), so Google Play
 * Billing must NOT be used (Play Payments policy, section 3). The Revolut payment page opens in
 * the system browser (Custom Tab), where Google Pay works.
 *
 * Build: npm run app:build, then native/android (gradlew bundleRelease).
 */
const config: CapacitorConfig = {
  appId: "com.aibyteconsult.alessandrostudio",
  appName: "Alessandro Studio",
  webDir: "dist-app",
  backgroundColor: "#0f2e1d",
  android: { path: "native/android", backgroundColor: "#0f2e1d" },
  server: { androidScheme: "https" },
  plugins: {
    CapacitorHttp: { enabled: true },
    SplashScreen: { launchShowDuration: 0, launchAutoHide: true, backgroundColor: "#0f2e1d", showSpinner: false },
    // Pushes are shown while the app is open too.
    PushNotifications: { presentationOptions: ["alert", "sound"] },
  },
};

export default config;
