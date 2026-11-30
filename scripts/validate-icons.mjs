#!/usr/bin/env node
/**
 * Validação automatizada da camada de favicon / app icons / PWA.
 *
 *   npm test            (fontes em public/ + index.html + manifest)
 *
 * Verifica:
 *   1. Ativo de marca (SVG oficial): estrutura e segurança.
 *   2. Rasters: existência, assinatura PNG, dimensões reais, modo de cor,
 *      opacidade, cantos, ponto central, safe zone do ícone maskable.
 *   3. favicon.ico: cabeçalho ICO, frames 16/32/48, offsets, bpp.
 *   4. manifest.webmanifest: JSON válido, campos obrigatórios, ícones existentes
 *      com sizes/type/purpose coerentes com os ficheiros reais.
 *   5. index.html: tags <link>/<meta> esperadas, sem duplicados, caminhos existentes,
 *      coerência com o manifest (theme-color, short_name, lang, name/título).
 *   6. dist/ (se existir): contém os mesmos ficheiros e tags (validação pós-build).
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = resolve(ROOT, "public");
const SOURCE_SVG = resolve(ROOT, "assets/brand/chelton-mahoze-mark.svg");
const INDEX_HTML = resolve(ROOT, "index.html");
const MANIFEST = resolve(PUBLIC_DIR, "manifest.webmanifest");

// Cores da marca (têm de coincidir com scripts/generate-icons.mjs e o SVG oficial).
const BRAND = { background: "#111111", foreground: "#F5F5F2" };

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const EXPECTED_PNG = {
  "icon-192.png": { w: 192, h: 192, alpha: true, fullBleed: false },
  "icon-512.png": { w: 512, h: 512, alpha: true, fullBleed: false },
  "apple-touch-icon.png": { w: 180, h: 180, alpha: false, fullBleed: true },
  "icon-maskable-512.png": { w: 512, h: 512, alpha: false, fullBleed: true, safeZone: true },
};

let passed = 0;
const failures = [];
const warnings = [];
const check = (ok, label, detail = "") => {
  if (ok) {
    passed++;
    console.log(`  ✔ ${label}`);
  } else {
    failures.push(label + (detail ? ` — ${detail}` : ""));
    console.log(`  ✘ ${label}${detail ? ` — ${detail}` : ""}`);
  }
};
const warn = (label) => warnings.push(label) && console.log(`  ⚠ ${label}`);
const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const near = (a, b, tol = 3) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;
const BG = hexToRgb(BRAND.background);
const FG = hexToRgb(BRAND.foreground);

async function readPixels(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, px: (x, y) => {
    const i = (y * info.width + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  } };
}

function pngInfo(buf) {
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIG)) return null;
  return {
    w: buf.readUInt32BE(16),
    h: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25], // 2 = RGB (sem alpha), 6 = RGBA
  };
}

function parseIco(buf) {
  if (buf.length < 6) return { error: "ficheiro demasiado curto" };
  const reserved = buf.readUInt16LE(0);
  const type = buf.readUInt16LE(2);
  const count = buf.readUInt16LE(4);
  if (reserved !== 0 || type !== 1) return { error: `reserved=${reserved} type=${type}` };
  if (count === 0 || buf.length < 6 + 16 * count) return { error: `count=${count}` };
  const frames = [];
  for (let i = 0; i < count; i++) {
    const e = 6 + i * 16;
    const w = buf.readUInt8(e) || 256;
    const h = buf.readUInt8(e + 1) || 256;
    const bpp = buf.readUInt16LE(e + 6);
    const size = buf.readUInt32LE(e + 8);
    const offset = buf.readUInt32LE(e + 12);
    if (offset + size > buf.length) return { error: `frame ${i}: offset+size fora do ficheiro` };
    const img = buf.subarray(offset, offset + size);
    let iw, ih, ibpp, encoding;
    if (img.subarray(0, 8).equals(PNG_SIG)) {
      const p = pngInfo(img);
      iw = p.w; ih = p.h; ibpp = p.bitDepth * (p.colorType === 6 ? 4 : p.colorType === 2 ? 3 : 4); encoding = "png";
    } else {
      iw = img.readInt32LE(4); ih = img.readInt32LE(8) / 2; ibpp = img.readUInt16LE(14); encoding = "bmp";
    }
    frames.push({ w, h, bpp, size, offset, iw, ih, ibpp, encoding });
  }
  const last = frames.at(-1);
  const exact = last.offset + last.size === buf.length;
  return { count, frames, exact };
}

async function main() {
  console.log("\n1. Ativo de marca (SVG oficial)");
  {
    const ok = existsSync(SOURCE_SVG);
    check(ok, "assets/brand/chelton-mahoze-mark.svg existe");
    if (ok) {
      const svg = await readFile(SOURCE_SVG, "utf8");
      check(/^\s*<\?xml|^\s*<svg[\s>]/.test(svg) && /<\/svg>\s*$/.test(svg), "SVG: raiz <svg> bem formada");
      check(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svg), "SVG: xmlns presente");
      check(/viewBox="0 0 64 64"/.test(svg), "SVG: viewBox 0 0 64 64");
      check(!/<script|<foreignObject|<iframe|on[a-z]+\s*=|javascript:/i.test(svg), "SVG: sem scripts, handlers nem foreignObject");
      check(!/(href|src)\s*=\s*["']\s*(https?:)?\/\//i.test(svg) && !/@import|<image/i.test(svg), "SVG: sem referências externas");
      check(svg.includes(`fill="${BRAND.background}"`) && svg.includes(`fill="${BRAND.foreground}"`), "SVG: cores da marca (#111111 / #F5F5F2)");
      try {
        await sharp(Buffer.from(svg));
        check(true, "SVG: rasterizável (librsvg)");
      } catch (e) {
        check(false, "SVG: rasterizável (librsvg)", e.message);
      }
    }
  }

  console.log("\n2. Rasters em public/");
  const files = {};
  for (const [name, exp] of Object.entries(EXPECTED_PNG)) {
    const file = resolve(PUBLIC_DIR, name);
    if (!existsSync(file)) {
      check(false, `${name} existe`);
      continue;
    }
    const buf = await readFile(file);
    files[name] = buf;
    const info = pngInfo(buf);
    check(!!info, `${name}: assinatura PNG válida`);
    if (!info) continue;
    check(info.w === exp.w && info.h === exp.h, `${name}: dimensões ${exp.w}×${exp.h}`, `obtido ${info.w}×${info.h}`);
    const hasAlpha = info.colorType === 6;
    check(hasAlpha === exp.alpha, `${name}: ${exp.alpha ? "com canal alpha" : "sem canal alpha (opaco)"}`, `colorType=${info.colorType}`);
    if (info.w !== exp.w || info.h !== exp.h) continue;

    const img = await readPixels(file);
    const c = Math.floor(exp.w / 2);
    check(near(img.px(c, c).slice(0, 3), FG, 6), `${name}: ponto central na cor de primeiro plano`, JSON.stringify(img.px(c, c)));
    const q = Math.floor(exp.w / 4);
    check(near(img.px(q, c).slice(0, 3), BG, 6), `${name}: fundo na cor da marca`, JSON.stringify(img.px(q, c)));
    if (exp.fullBleed) {
      let allOpaque = true;
      for (let i = 3; i < img.data.length; i += 4) if (img.data[i] !== 255) { allOpaque = false; break; }
      check(allOpaque, `${name}: 100% opaco`);
      const corners = [img.px(0, 0), img.px(exp.w - 1, 0), img.px(0, exp.h - 1), img.px(exp.w - 1, exp.h - 1)];
      check(corners.every((p) => near(p.slice(0, 3), BG, 6)), `${name}: cantos preenchidos (full-bleed, sem máscara artificial)`);
    } else {
      const corners = [img.px(0, 0), img.px(exp.w - 1, 0), img.px(0, exp.h - 1), img.px(exp.w - 1, exp.h - 1)];
      check(corners.every((p) => p[3] === 0), `${name}: cantos transparentes (raio oficial preservado)`);
    }
    if (exp.safeZone) {
      // Safe zone Android: círculo central de diâmetro 80%. Tudo fora tem de ser fundo uniforme.
      const r = 0.4 * exp.w;
      let outsideOk = true;
      for (let y = 0; y < exp.h && outsideOk; y++) {
        for (let x = 0; x < exp.w; x++) {
          const dx = x + 0.5 - exp.w / 2;
          const dy = y + 0.5 - exp.h / 2;
          if (dx * dx + dy * dy > r * r) {
            const p = img.px(x, y);
            if (!near(p.slice(0, 3), BG, 6)) { outsideOk = false; break; }
          }
        }
      }
      check(outsideOk, `${name}: conteúdo dentro da safe zone maskable (80%)`);
    }
  }

  console.log("\n3. favicon.ico");
  {
    const file = resolve(PUBLIC_DIR, "favicon.ico");
    if (!existsSync(file)) check(false, "favicon.ico existe");
    else {
      const ico = parseIco(await readFile(file));
      if (ico.error) check(false, `favicon.ico: cabeçalho válido`, ico.error);
      else {
        check(true, `favicon.ico: ICONDIR válido, ${ico.count} frames`);
        check(ico.frames.map((f) => f.w).join(",") === "16,32,48", "favicon.ico: frames 16, 32 e 48", ico.frames.map((f) => f.w).join(","));
        check(ico.frames.every((f) => f.iw === f.w && f.ih === f.h), "favicon.ico: dimensões internas coerentes com o diretório");
        check(ico.frames.every((f) => f.ibpp === 32), "favicon.ico: frames 32-bit (alpha)", ico.frames.map((f) => f.ibpp).join(","));
        check(ico.exact, "favicon.ico: sem bytes extra após o último frame");
      }
    }
  }

  console.log("\n4. favicon.svg (cópia do ativo oficial)");
  {
    const file = resolve(PUBLIC_DIR, "favicon.svg");
    if (!existsSync(file) || !existsSync(SOURCE_SVG)) check(false, "public/favicon.svg existe");
    else {
      const same = (await readFile(file)).equals(await readFile(SOURCE_SVG));
      check(same, "public/favicon.svg é idêntico a assets/brand/chelton-mahoze-mark.svg");
    }
  }

  console.log("\n5. manifest.webmanifest");
  let manifest = null;
  {
    if (!existsSync(MANIFEST)) check(false, "manifest.webmanifest existe");
    else {
      try {
        manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
        check(true, "manifest: JSON válido");
      } catch (e) {
        check(false, "manifest: JSON válido", e.message);
      }
    }
    if (manifest) {
      for (const k of ["name", "short_name", "start_url", "display", "icons"]) {
        check(manifest[k] !== undefined && manifest[k] !== "", `manifest: campo obrigatório "${k}"`);
      }
      check(/^#([0-9a-f]{6})$/i.test(manifest.theme_color || ""), "manifest: theme_color hex válido", String(manifest.theme_color));
      check(/^#([0-9a-f]{6})$/i.test(manifest.background_color || ""), "manifest: background_color hex válido", String(manifest.background_color));
      check(manifest.theme_color === manifest.background_color, "manifest: theme_color == background_color (splash coerente)");
      check(manifest.display === "standalone" || manifest.display === "minimal-ui" || manifest.display === "fullscreen" || manifest.display === "browser", "manifest: display válido");
      check(manifest.start_url === "/" && manifest.scope === "/" && existsSync(INDEX_HTML), "manifest: start_url/scope raiz resolvida por index.html");
      if ((manifest.short_name || "").length > 12) warn(`short_name "${manifest.short_name}" tem ${manifest.short_name.length} caracteres — alguns launchers Android truncam para ~12`);
      const seen = new Set();
      const sizesSeen = new Set();
      for (const icon of manifest.icons || []) {
        const key = `${icon.src}|${icon.purpose || "any"}`;
        check(!seen.has(key), `manifest: ícone único ${key}`);
        seen.add(key);
        const file = resolve(PUBLIC_DIR, icon.src.replace(/^\//, ""));
        if (!existsSync(file)) { check(false, `manifest: ${icon.src} existe em public/`); continue; }
        check(["any", "maskable", "monochrome"].includes(icon.purpose || "any"), `manifest: purpose válido em ${icon.src}`);
        const buf = await readFile(file);
        if (icon.type === "image/png") {
          const p = pngInfo(buf);
          check(!!p, `manifest: ${icon.src} é PNG`, p ? "" : "assinatura inválida");
          if (p) {
            const declared = `${p.w}x${p.h}`;
            check(icon.sizes === declared, `manifest: sizes "${icon.sizes}" == dimensão real ${declared}`);
            sizesSeen.add(declared);
          }
        } else if (icon.type === "image/svg+xml") {
          check(icon.sizes === "any" && /^\s*(<\?xml|<svg)/.test(buf.toString("utf8")), `manifest: ${icon.src} é SVG com sizes "any"`);
        } else {
          check(false, `manifest: type suportado em ${icon.src}`, String(icon.type));
        }
      }
      check(sizesSeen.has("192x192"), "manifest: inclui ícone 192×192 (installability)");
      check(sizesSeen.has("512x512"), "manifest: inclui ícone 512×512 (installability)");
      check((manifest.icons || []).some((i) => i.purpose === "maskable"), "manifest: inclui ícone maskable (validado em §2)");
    }
  }

  console.log("\n6. index.html — metadados renderizados");
  {
    if (!existsSync(INDEX_HTML)) check(false, "index.html existe");
    else {
      const html = await readFile(INDEX_HTML, "utf8");
      const head = html.slice(0, html.indexOf("</head>"));
      const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
      const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
      const attr = (tag, name) => { const m = new RegExp(`${name}\\s*=\\s*"([^"]*)"`).exec(tag); return m ? m[1] : null; };
      const byRel = (rel) => links.filter((l) => (attr(l, "rel") || "").split(/\s+/).includes(rel));
      const metaName = (n) => metas.filter((m) => attr(m, "name") === n || attr(m, "property") === n);
      const one = (arr, label) => check(arr.length === 1, `head: exatamente 1 ${label}`, `encontrados ${arr.length}`);

      check(/<title>[^<]+<\/title>/.test(head), "head: <title> presente");
      check(metaName("description").length === 1, "head: 1 meta description (SEO preservado)");
      const manifestLinks = byRel("manifest");
      one(manifestLinks, '<link rel="manifest">');
      check(attr(manifestLinks[0] || "", "href") === "/manifest.webmanifest", "head: manifest href = /manifest.webmanifest");
      const apple = byRel("apple-touch-icon");
      one(apple, '<link rel="apple-touch-icon">');
      check(attr(apple[0] || "", "href") === "/apple-touch-icon.png" && !attr(apple[0] || "", "sizes"), "head: apple-touch-icon sem sizes (180×180 implícito)");
      const icons = byRel("icon");
      check(icons.length >= 2, "head: ≥2 <link rel=\"icon\"> (ICO legado + SVG)");
      check(icons.some((l) => attr(l, "href") === "/favicon.ico"), "head: favicon ICO declarado");
      check(icons.some((l) => attr(l, "href") === "/favicon.svg" && attr(l, "type") === "image/svg+xml"), "head: favicon SVG declarado com type image/svg+xml");
      check(!byRel("shortcut icon").length, "head: sem 'shortcut icon' duplicado (obsoleto)");
      const dupes = links.filter((l, i) => links.indexOf(l) !== i);
      check(dupes.length === 0, "head: sem <link> duplicados", dupes.join(" | "));
      const missing = links.map((l) => attr(l, "href")).filter((h) => h && h.startsWith("/") && !existsSync(resolve(PUBLIC_DIR, h.slice(1))) && h !== "/index.html");
      check(missing.length === 0, "head: todos os href locais existem em public/", missing.join(", "));
      const tc = metaName("theme-color");
      check(tc.length === 1 && attr(tc[0], "content") === manifest?.theme_color, "head: theme-color == manifest.theme_color", attr(tc[0] || "", "content"));
      const amt = metaName("apple-mobile-web-app-title");
      check(amt.length === 1 && attr(amt[0], "content") === manifest?.short_name, "head: apple-mobile-web-app-title == manifest.short_name", attr(amt[0] || "", "content"));
      check(metaName("apple-mobile-web-app-capable").length === 1 && attr(metaName("apple-mobile-web-app-capable")[0], "content") === "yes", "head: apple-mobile-web-app-capable=yes");
      check(metaName("mobile-web-app-capable").length === 1, "head: mobile-web-app-capable=yes");
      check(metaName("application-name").length === 1, "head: application-name presente");
      const lang = /<html\s+lang="([^"]+)"/.exec(html)?.[1];
      check(!!lang && lang === manifest?.lang, "html lang == manifest.lang", `${lang} vs ${manifest?.lang}`);
      check(metaName("og:title").length === 1 && metaName("og:description").length === 1 && metaName("twitter:card").length === 1, "head: Open Graph + Twitter presentes");
      check(!/<link[^>]+rel=["']icon["'][^>]+href=["'](?!\/)/.test(head) && !/(src|href)=["'](?!https?:|\/|#|data:)[^"']+\.(png|ico|svg|webmanifest)/.test(head), "head: sem referências a caminhos locais de desenvolvimento");
      const title = /<title>([^<]+)<\/title>/.exec(head)?.[1];
      if (title !== manifest?.name) warn(`<title> "${title}" != manifest.name "${manifest?.name}"`);
      if (!metaName("og:image").length) warn("sem og:image (nenhuma imagem OG oficial disponível neste repositório)");
    }
  }

  console.log("\n7. dist/ (resultado do build, se existir)");
  {
    const dist = resolve(ROOT, "dist");
    if (!existsSync(resolve(dist, "index.html"))) {
      warn("dist/ inexistente — corre `npm run build` e volta a correr `npm test` para validar o output");
    } else {
      const html = await readFile(resolve(dist, "index.html"), "utf8");
      for (const needle of ['rel="manifest"', 'rel="apple-touch-icon"', 'rel="icon"', "/favicon.svg", "/favicon.ico"]) {
        check(html.includes(needle), `dist/index.html contém ${needle}`);
      }
      for (const f of ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "manifest.webmanifest"]) {
        const ok = existsSync(resolve(dist, f));
        check(ok, `dist/${f} presente`);
        if (ok && files[f]) check((await readFile(resolve(dist, f))).equals(files[f]), `dist/${f} idêntico a public/${f}`);
        if (ok && f === "manifest.webmanifest") check((await readFile(resolve(dist, f))).equals(await readFile(MANIFEST)), "dist/manifest.webmanifest idêntico ao original");
        if (ok && f === "favicon.svg") check((await readFile(resolve(dist, f))).equals(await readFile(SOURCE_SVG)), "dist/favicon.svg idêntico ao ativo oficial");
      }
    }
  }

  console.log(`\nResultado: ${passed} passed, ${failures.length} failed, ${warnings.length} avisos`);
  if (failures.length) {
    console.log("\nFALHOS:");
    for (const f of failures) console.log(`  - ${f}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
