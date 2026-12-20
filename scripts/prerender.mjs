// Build-time prerender of the shop page (dist/index.html) and of one page per
// catalogue section (dist/<section>/index.html, paths from src/data/categoryPaths.ts).
//
// Why: GitHub Pages serves the raw index.html, and in it #root is empty. Search
// engines that do not run JavaScript, ChatGPT and other AI browsers saw only the
// <title> and the <noscript> line, so to them the site looked empty or "could not
// be opened". This script opens the built page in a headless browser, lets React
// render it and writes the rendered markup of #root back into dist/index.html.
// React still renders the page on load (createRoot replaces #root), so visitors
// see exactly the same live site.
//
// Only the local build and the public catalogue API are reachable while
// rendering, so the snapshot carries the owner's current titles, prices and
// hidden products (a snapshot as of the deploy; the browser reloads them live).
// Analytics, fonts, product photos from n8n and everything else are blocked.
//
// Same approach as scripts/prerender.mjs on aibyteconsult.com. If Playwright or
// a browser is missing it prints a warning and leaves the file untouched, so a
// build never fails on it. Set PRERENDER=0 to skip.
import { createServer } from "node:http";
import { readFile, writeFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { CATEGORY_PATHS } from "../src/data/categoryPaths.ts";

const distDir = path.resolve("dist");
const CATALOG_API = "https://n8n.aibyteconsult.com/webhook/alessandro-catalog";

if (process.env.PRERENDER === "0") {
  console.log("Prerender: skipped (PRERENDER=0).");
  process.exit(0);
}

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.warn("Prerender: skipped (playwright is not installed).");
    process.exit(0);
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json", ".mp4": "video/mp4",
};

const indexFile = path.join(distDir, "index.html");
const original = await readFile(indexFile, "utf8");

const routes = ["/", ...Object.values(CATEGORY_PATHS).map((slug) => `/${slug}/`)];

// Serves dist/ the way GitHub Pages does; every page route gets the pristine file.
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (routes.includes(url.pathname) || url.pathname === "/index.html") {
      res.writeHead(200, { "Content-Type": MIME[".html"] });
      return res.end(original);
    }
    let file = path.join(distDir, decodeURIComponent(url.pathname));
    if (!file.startsWith(distDir)) throw new Error("outside dist");
    if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
    const info = await stat(file).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(500);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const wordCount = (html) =>
  html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

// No script copies in the snapshot, and no entrance-animation styles that would
// leave text invisible (opacity 0 / transforms); React sets its own on mount.
const cleanMarkup = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/\sstyle="([^"]*)"/gi, (match, css) => {
      if (!/opacity:\s*0(?![.\d])|transform:/i.test(css)) return match;
      const kept = css
        .split(";")
        .map((rule) => rule.trim())
        .filter((rule) => rule && !/^(opacity|transform|will-change|filter)\s*:/i.test(rule))
        .join("; ");
      return kept ? ` style="${kept}"` : "";
    });

let browser;
try {
  // Behind an HTTPS proxy (CI or a cloud container) the browser needs it too,
  // or the catalogue request fails.
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: "127.0.0.1,localhost" } } : {});
} catch (error) {
  console.warn(`Prerender: skipped (browser did not start: ${error.message.split("\n")[0]}).`);
  server.close();
  process.exit(0);
}

try {
  // English, like <html lang="en"> and the canonical; empty storage so a stored
  // language choice never leaks into the snapshot.
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", locale: "en-US" });
  await context.addInitScript(() => {
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {
      // Storage blocked: nothing to clear.
    }
  });
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (url.startsWith(CATALOG_API)) {
      // The API answers CORS only for alessandro-studio.eu, so fetch it outside
      // the page and hand the answer to the local origin.
      try {
        const response = await route.fetch();
        return route.fulfill({ response, headers: { ...response.headers(), "access-control-allow-origin": "*" } });
      } catch {
        return route.abort();
      }
    }
    return route.abort();
  });

  const escapeAttr = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const marker = '<div id="root"></div>';
  let written = 0;
  for (const route of routes) {
    const page = await context.newPage();
    let catalogOk = false;
    page.on("response", (r) => {
      if (r.url().startsWith(CATALOG_API) && r.ok()) catalogOk = true;
    });
    try {
      await page.goto(`${origin}${route}`, { waitUntil: "networkidle", timeout: 30000 });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 800) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(500);

      const rendered = cleanMarkup(await page.$eval("#root", (el) => el.innerHTML));
      // Structured data that react-helmet-async put into <head> (product list with
      // prices). Kept with its data-rh attribute, so Helmet replaces it on load
      // instead of adding a second copy.
      const headLd = await page.$$eval('head script[type="application/ld+json"][data-rh]', (els) =>
        els.map((el) => el.outerHTML).join("\n"),
      );
      const title = await page.title();
      const canonical = await page.$eval('link[rel="canonical"][data-rh]', (el) => el.href).catch(() => null);
      const lang = await page.evaluate(() => document.documentElement.lang || "en");
      if (!catalogOk) {
        // Without the owner's data the static defaults could show hidden products or
        // wrong prices: keep the plain file rather than freeze something untrue.
        console.warn(`Prerender: ${route} catalogue API did not answer, page kept plain.`);
      } else if (lang !== "en") {
        console.warn(`Prerender: ${route} rendered in "${lang}", page kept plain.`);
      } else if (!original.includes(marker) || wordCount(rendered) < 100 || !canonical) {
        console.warn(`Prerender: ${route} nothing useful rendered (${wordCount(rendered)} words), page kept plain.`);
      } else {
        // The static <head> was written for "/": give each section page its own
        // title, canonical and share URL, as the app sets them in the browser.
        const t = escapeAttr(title);
        const c = escapeAttr(canonical);
        const html = original
          .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
          .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${c}$2`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${c}$2`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
          .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`)
          .replace(marker, `<div id="root">${rendered}</div>`)
          .replace("</head>", `${headLd}\n</head>`);
        const dir = path.join(distDir, route.slice(1));
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, "index.html"), html, "utf8");
        written += 1;
      }
    } catch (error) {
      console.warn(`Prerender: ${route} kept plain (${error.message.split("\n")[0]}).`);
    } finally {
      await page.close();
    }
  }
  console.log(`Prerender: wrote full HTML for ${written} of ${routes.length} pages.`);
} catch (error) {
  console.warn(`Prerender: kept the plain index.html (${error.message.split("\n")[0]}).`);
} finally {
  await browser.close();
  server.close();
}
process.exit(0);
