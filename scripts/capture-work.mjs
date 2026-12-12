#!/usr/bin/env node
/**
 * capture-work.mjs — captura LOCAL de screenshots reais dos projetos.
 *
 * Substitui o antigo serviço externo de captura (thum.io): com Playwright
 * instalado, visita cada site publicado e grava
 * `src/assets/work/captures/<slug>-cover` + `<slug>-g0`…`<slug>-gN`
 * (png), que o bundle passa a preferir automaticamente
 * (ver `src/assets/work/index.ts`).
 *
 * FALLBACK CLARO: sem Playwright, sem browser ou sem rede, o script
 * informa o motivo e termina sem tocar em nenhum asset — o site mantém
 * as imagens reais já registadas (capturas originais do site cheltonm +
 * artes oficiais do walkfintech, em `src/assets/work/`). Nunca gera
 * placeholders nem URLs de captura de terceiros.
 *
 * Uso:
 *   npm run capture
 *   (uma vez: npm i -D playwright && npx playwright install chromium)
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src/assets/work/captures");

/* Alvos = sites publicados dos projetos. `gallery` = nº de vistas com
   scroll para os slots g0… (0 = projeto sem galeria registada). */
const TARGETS = [
  { slug: "orbita", url: "https://v0-orbita-site.vercel.app/", gallery: 1 },
  { slug: "sidmissabeauty", url: "https://sidmissa-beauty.vercel.app/", gallery: 3 },
  { slug: "lumera", url: "https://v0-lumera-solar.vercel.app/", gallery: 3 },
  { slug: "walk", url: "https://walkfashion.runable.site/", gallery: 3 },
  { slug: "walkfintech", url: "https://walkfintech.vercel.app/", gallery: 3 },
];

const firstLine = (e) => String(e?.message ?? e).split("\n")[0];

function fallback(reason) {
  console.warn("\n⚠️  CAPTURA NÃO EXECUTADA — fallback claro");
  console.warn(`   Motivo: ${reason}`);
  console.warn("   Nenhum placeholder foi gerado e nenhum asset foi alterado.");
  console.warn("   O site continua a usar as imagens reais registadas em");
  console.warn("   src/assets/work/index.ts (capturas locais + artes oficiais do produto).");
  console.warn("   Para capturar quando o ambiente permitir:");
  console.warn("     npm i -D playwright && npx playwright install chromium");
  console.warn("     npm run capture\n");
}

async function main() {
  let chromium;
  try {
    const mod = await import("playwright");
    chromium = mod.chromium ?? mod.default?.chromium;
  } catch {
    return fallback("Playwright não está instalado neste ambiente.");
  }
  if (!chromium) return fallback("módulo Playwright sem export `chromium`.");

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    return fallback(`browser indisponível (${firstLine(e)}).`);
  }

  const results = [];
  try {
    await mkdir(outDir, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    for (const t of TARGETS) {
      try {
        await page.goto(t.url, { waitUntil: "networkidle", timeout: 25000 });
        await page.waitForTimeout(800);
        await page.screenshot({ path: path.join(outDir, `${t.slug}-cover.png`) });
        for (let i = 0; i < t.gallery; i++) {
          await page.evaluate(
            (f) => window.scrollTo(0, Math.floor(document.body.scrollHeight * f)),
            0.4 + i * 0.28,
          );
          await page.waitForTimeout(600);
          await page.screenshot({ path: path.join(outDir, `${t.slug}-g${i}.png`) });
        }
        results.push(`ok     ${t.slug}`);
      } catch (e) {
        results.push(
          `falha  ${t.slug} — ${firstLine(e)} (mantém-se a imagem real registada)`,
        );
      }
    }
  } finally {
    await browser.close();
  }

  console.log("\nCaptura Playwright — resumo:");
  for (const r of results) console.log(`  ${r}`);
  console.log(
    "\nNota: os `alt` mantêm os do registo em src/assets/work/index.ts — " +
      "revê-os depois de capturas reais.",
  );

  if (results.length === 0 || results.every((r) => r.startsWith("falha"))) {
    fallback("todos os alvos falharam.");
  }
}

main().catch((e) => fallback(`erro inesperado: ${firstLine(e)}`));
