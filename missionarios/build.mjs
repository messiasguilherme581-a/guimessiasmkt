// Gera dist/<site>/ para cada pasta em sites/.  Uso: node build.mjs [slug]
import { readdirSync, mkdirSync, writeFileSync, cpSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderSite, renderAdmin } from "./template/render.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const only = process.argv[2];
const slugs = readdirSync(join(ROOT, "sites")).filter((s) => !only || s === only);

for (const slug of slugs) {
  const dir = join(ROOT, "sites", slug);
  const { default: c } = await import(pathToFileURL(join(dir, "site.mjs")).href + `?t=${Date.now()}`);
  if (c.slug !== slug) throw new Error(`${slug}: o slug do site.mjs precisa ser "${slug}"`);
  const out = join(ROOT, "dist", slug);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "vendor"), { recursive: true });

  writeFileSync(join(out, "index.html"), renderSite(c));
  writeFileSync(join(out, "atualizar.html"), renderAdmin(c));
  for (const f of ["styles.css", "app.js", "atualizar.js"]) cpSync(join(ROOT, "template", f), join(out, f));
  cpSync(join(ROOT, "template", "vendor", "qrcode.js"), join(out, "vendor", "qrcode.js"));
  cpSync(join(dir, "img"), join(out, "img"), { recursive: true });

  const letra = (c.marca.inicial || c.marca.nome[0]).toUpperCase();
  writeFileSync(join(out, "favicon.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${c.tema.ink}"/><text x="32" y="45" text-anchor="middle" font-family="Impact,Arial Narrow,sans-serif" font-size="38" fill="${c.tema.accent}">${letra}</text></svg>`);
  writeFileSync(join(out, "robots.txt"), `User-agent: *\nDisallow: /atualizar\nSitemap: https://${c.dominio}/sitemap.xml\n`);
  writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://${c.dominio}/</loc></url></urlset>\n`);
  writeFileSync(join(out, "_headers"), `/atualizar*\n  X-Robots-Tag: noindex\n/img/*\n  Cache-Control: public, max-age=604800\n`);
  if (!existsSync(join(dir, "img", "og.jpg"))) console.warn(`  ! ${slug}: falta img/og.jpg (prévia no WhatsApp). Rode: node og.mjs ${slug}`);
  console.log(`✓ ${slug} → dist/${slug} (https://${c.dominio})`);
}
