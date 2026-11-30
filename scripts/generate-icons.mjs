#!/usr/bin/env node
/**
 * Gera todos os ícones raster a partir do símbolo oficial em
 * `assets/brand/chelton-mahoze-mark.svg` (fonte única de verdade).
 *
 *   npm run icons
 *
 * Saída (em public/):
 *   favicon.ico            16/32/48 — frames BMP 32-bit (compatibilidade legada)
 *   apple-touch-icon.png   180×180 — sem cantos pré-arredondados (o iOS aplica a máscara)
 *   icon-192.png            192×192 — PWA purpose "any" (símbolo oficial, cantos arredondados)
 *   icon-512.png            512×512 — PWA purpose "any"
 *   icon-maskable-512.png   512×512 — PWA purpose "maskable" (fundo full-bleed, conteúdo na safe zone)
 *   favicon.svg            cópia do símbolo oficial (favicon vetorial)
 */
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = resolve(ROOT, "public");
const SOURCE_SVG = resolve(ROOT, "assets/brand/chelton-mahoze-mark.svg");

// Cores da marca — têm de coincidir com o SVG oficial (validadas por scripts/validate-icons.mjs).
export const BRAND = Object.freeze({
  background: "#111111",
  foreground: "#F5F5F2",
});

/**
 * Renderiza o símbolo a `size` px. Com `fullBleed`, os cantos arredondados são
 * preenchidos com a cor de fundo da marca (quadrado opaco) — usado nos formatos
 * em que a plataforma aplica a sua própria máscara (iOS, Android maskable).
 */
async function renderMark(size, { fullBleed = false } = {}) {
  const svg = await readFile(SOURCE_SVG);
  // Oversampling 4× + Lanczos para anti-aliasing limpo em tamanhos pequenos.
  const density = Math.max(72, Math.round((72 * size * 4) / 64));
  const mark = await sharp(svg, { density })
    .resize(size, size, { fit: "contain", kernel: "lanczos3" })
    .png()
    .toBuffer();

  if (!fullBleed) return sharp(mark).ensureAlpha().png().toBuffer();

  const bg = await sharp({
    create: { width: size, height: size, channels: 4, background: BRAND.background },
  })
    .png()
    .toBuffer();
  return sharp(bg).composite([{ input: mark }]).png().toBuffer();
}

/** Codifica um frame ICO como BITMAPINFOHEADER 32-bit BGRA (bottom-up) + máscara AND 1-bit. */
function icoBmpFrame(rgba, width, height) {
  const xorSize = width * height * 4;
  const andStride = ((width + 31) >> 5) << 2; // linhas alinhadas a 4 bytes
  const andSize = andStride * height;

  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0); // biSize
  header.writeInt32LE(width, 4);
  header.writeInt32LE(height * 2, 8); // XOR + AND
  header.writeUInt16LE(1, 12); // biPlanes
  header.writeUInt16LE(32, 14); // biBitCount
  header.writeUInt32LE(0, 16); // BI_RGB
  header.writeUInt32LE(xorSize + andSize, 20);
  header.writeInt32LE(0, 24);
  header.writeInt32LE(0, 28);
  header.writeUInt32LE(0, 32);
  header.writeUInt32LE(0, 36);

  const xor = Buffer.alloc(xorSize);
  const and = Buffer.alloc(andSize, 0);
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4; // bottom-up
    for (let x = 0; x < width; x++) {
      const s = srcRow + x * 4;
      const d = (y * width + x) * 4;
      xor[d] = rgba[s + 2]; // B
      xor[d + 1] = rgba[s + 1]; // G
      xor[d + 2] = rgba[s]; // R
      xor[d + 3] = rgba[s + 3]; // A
      if (rgba[s + 3] === 0) and[y * andStride + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return Buffer.concat([header, xor, and]);
}

/** Escreve um .ico multi-tamanho (ICONDIR + ICONDIRENTRY[] + imagens). */
function buildIco(frames) {
  const dir = Buffer.alloc(6 + 16 * frames.length);
  dir.writeUInt16LE(0, 0); // reserved
  dir.writeUInt16LE(1, 2); // type: icon
  dir.writeUInt16LE(frames.length, 4);
  let offset = dir.length;
  frames.forEach((frame, i) => {
    const e = 6 + i * 16;
    dir.writeUInt8(frame.size >= 256 ? 0 : frame.size, e);
    dir.writeUInt8(frame.size >= 256 ? 0 : frame.size, e + 1);
    dir.writeUInt8(0, e + 2); // palette
    dir.writeUInt8(0, e + 3); // reserved
    dir.writeUInt16LE(1, e + 4); // planes
    dir.writeUInt16LE(32, e + 6); // bpp
    dir.writeUInt32LE(frame.data.length, e + 8);
    dir.writeUInt32LE(offset, e + 12);
    offset += frame.data.length;
  });
  return Buffer.concat([dir, ...frames.map((f) => f.data)]);
}

async function main() {
  await mkdir(PUBLIC_DIR, { recursive: true });

  // 1. Favicon vetorial — cópia exata do símbolo oficial.
  await copyFile(SOURCE_SVG, resolve(PUBLIC_DIR, "favicon.svg"));

  // 2. Ícones "any" (símbolo oficial, cantos arredondados, alpha).
  for (const size of [192, 512]) {
    await writeFile(resolve(PUBLIC_DIR, `icon-${size}.png`), await renderMark(size));
  }

  // 3. Apple Touch Icon — 180×180, opaco, SEM cantos pré-arredondados.
  const apple = await sharp(await renderMark(180, { fullBleed: true }))
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(resolve(PUBLIC_DIR, "apple-touch-icon.png"), apple);

  // 4. Maskable — 512×512, opaco, full-bleed (conteúdo dentro da safe zone de 80%).
  const maskable = await sharp(await renderMark(512, { fullBleed: true }))
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(resolve(PUBLIC_DIR, "icon-maskable-512.png"), maskable);

  // 5. ICO multi-tamanho 16/32/48.
  const frames = [];
  for (const size of [16, 32, 48]) {
    const { data } = await sharp(await renderMark(size))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    frames.push({ size, data: icoBmpFrame(data, size, size) });
  }
  await writeFile(resolve(PUBLIC_DIR, "favicon.ico"), buildIco(frames));

  console.log("Ícones gerados em public/:");
  for (const f of [
    "favicon.svg",
    "favicon.ico",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "icon-maskable-512.png",
  ]) {
    console.log(`  ${f}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
