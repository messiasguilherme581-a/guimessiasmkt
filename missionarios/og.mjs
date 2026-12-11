// Gera sites/<slug>/img/og.jpg (prévia de link no WhatsApp) a partir do site já construído.
// Uso: node build.mjs && node og.mjs [slug]
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = dirname(fileURLToPath(import.meta.url));
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
const only = process.argv[2];
const browser = await chromium.launch();
for (const slug of readdirSync(join(ROOT, "dist")).filter((s) => !only || s === only)) {
  const base = join(ROOT, "dist", slug);
  const srv = createServer((q, r) => {
    let p = join(base, decodeURIComponent(q.url.split("?")[0]));
    if (p.endsWith("/")) p += "index.html";
    if (!existsSync(p)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" }); r.end(readFileSync(p));
  }).listen(0);
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route(/supabase\.co/, (r) => r.abort());
  await page.goto(`http://localhost:${srv.address().port}/`, { waitUntil: "networkidle" }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(ROOT, "sites", slug, "img", "og.jpg"), type: "jpeg", quality: 82 });
  await page.close(); srv.close();
  console.log(`✓ og.jpg → sites/${slug}/img/og.jpg`);
}
await browser.close();
