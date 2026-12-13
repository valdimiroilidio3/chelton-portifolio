/* Ferramenta de verificação — render SSR do CaseStudy p/ ler os
 * aspect-ratio reais calculados pelo frame() adaptativo da galeria.
 * Não faz parte do build (stubs de DOM só para este contexto node).
 * Uso:
 *   node scripts/ssr-check.mjs [desktop|mobile] <slug>
 * Ex.: node scripts/ssr-check.mjs desktop walkfintech
 */
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mode = process.argv[2] ?? "desktop";
const slug = process.argv[3] ?? "walkfintech";
const mobile = mode === "mobile";

const domEl = () => ({
  style: { setProperty() {}, removeProperty() {} },
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
  setAttribute() {},
  removeAttribute() {},
  getAttribute: () => null,
  appendChild() {},
  removeChild() {},
  insertBefore() {},
  getBoundingClientRect: () => ({
    x: 0,
    y: 0,
    width: 1440,
    height: 900,
    top: 0,
    left: 0,
    right: 1440,
    bottom: 900,
    toJSON: () => ({}),
  }),
  clientWidth: 1440,
  clientHeight: 900,
  offsetWidth: 1440,
  offsetHeight: 900,
  scrollTop: 0,
  scrollLeft: 0,
});
globalThis.document = {
  ...domEl(),
  documentElement: domEl(),
  body: domEl(),
  createElement: () => domEl(),
  createElementNS: () => domEl(),
  createTextNode: () => ({}),
  createDocumentFragment: () => domEl(),
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null,
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
  hidden: false,
  visibilityState: "visible",
};
globalThis.window = globalThis.window ?? globalThis;
window.document = globalThis.document;
window.matchMedia = (q) => ({
  matches: mobile && q.includes("max-width"),
  media: q,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
});
globalThis.localStorage = {
  getItem: () => null,
  setItem() {},
  removeItem() {},
  clear() {},
  key: () => null,
  length: 0,
};
window.localStorage = globalThis.localStorage;
window.addEventListener = () => {};
window.removeEventListener = () => {};
window.dispatchEvent = () => false;
window.innerWidth = 1440;
window.innerHeight = 900;
window.devicePixelRatio = 1;
window.scrollX = 0;
window.scrollY = 0;
window.getComputedStyle = () => ({
  getPropertyValue: () => "",
  position: "static",
});
window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
window.cancelAnimationFrame = (id) => clearTimeout(id);
window.visualViewport = { width: 1440, height: 900, offsetLeft: 0, offsetTop: 0 };
globalThis.sessionStorage = {
  getItem: () => null,
  setItem() {},
  removeItem() {},
  clear() {},
  key: () => null,
  length: 0,
};
window.sessionStorage = globalThis.sessionStorage;
window.scrollTo = () => {};
globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
};
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
try {
  const { CaseStudy } = await vite.ssrLoadModule("/src/pages/CaseStudy.tsx");
  const { ContentProvider } = await vite.ssrLoadModule("/src/admin/store.tsx");
  const { AppProvider } = await vite.ssrLoadModule("/src/lib/app-context.tsx");
  const html = renderToString(
    React.createElement(
      MemoryRouter,
      { initialEntries: [`/work/${slug}`] },
      React.createElement(
        AppProvider,
        null,
        React.createElement(
          ContentProvider,
          null,
          React.createElement(
            Routes,
            null,
            React.createElement(Route, {
              path: "/work/:slug",
              element: React.createElement(CaseStudy),
            }),
          ),
        ),
      ),
    ),
  );
  const ratios = [...html.matchAll(/aspect-ratio:\s*([^;"]+)/g)].map((m) =>
    m[1].trim(),
  );
  if (ratios.length === 0) {
    console.log(`  [debug] html ${html.length} bytes; tem <main>: ${html.includes("<main")}; tem Navigate/redirect: ${html.includes("data-cursor") || html.includes("Redirect")}; início: ${JSON.stringify(html.slice(0, 240))}`);
  }
  console.log(`[${mode}/${slug}] aspect-ratios renderizados:`);
  ratios.forEach((r, i) => console.log(`  ${i}: ${r}`));
  if (ratios.length === 0) {
    console.log("  (nenhum — HTML sem componentes?)");
    process.exitCode = 1;
  }
} finally {
  await vite.close();
}
