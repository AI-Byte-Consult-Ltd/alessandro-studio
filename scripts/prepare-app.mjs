// Copies the website build (dist) into dist-app for the Android app, leaving out what only the
// website needs (the owner's admin panel, SEO files, GitHub Pages files), so the app stays small.
import { cpSync, rmSync, existsSync } from "node:fs";

const SKIP = new Set(["admin", "sitemap.xml", "robots.txt", "CNAME", "404.html", ".well-known", "og-image.jpg"]);
if (!existsSync("dist/index.html")) throw new Error("run npm run build first");
rmSync("dist-app", { recursive: true, force: true });
cpSync("dist", "dist-app", {
  recursive: true,
  filter: (src) => {
    const rel = src.replace(/^dist\/?/, "");
    if (SKIP.has(rel.split("/")[0])) return false;
    if (rel.endsWith(".map")) return false; // source maps are for the website only
    return true;
  },
});
console.log("dist-app ready");
