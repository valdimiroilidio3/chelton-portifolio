# chelton-portifolio

Portfólio de **Chelton Mahoze — Designer UI/UX** · React 19 + Vite 7 + Tailwind 4 + Motion,
com CMS embutido (`/adminchelton`) e camada completa de **favicon / app icons / PWA**.
Objetivo: reproduzir neste repositório o site em produção (https://cheltonmahoze.vercel.app/).

```bash
npm install
npm run dev        # desenvolvimento (http://localhost:5173)
npm run build      # build de produção → dist/
npm run preview    # serve dist/ localmente
npm run typecheck  # tsc --noEmit
npm test           # validação automatizada dos ícones/manifest/<head> (108 verificações)
npm run icons      # regenera TODOS os rasters a partir de assets/brand/*.svg
npm run capture    # screenshots reais dos projetos via Playwright (fallback claro sem browser/rede)
```

---

## 1. Site

| Área | Rota | Conteúdo |
|---|---|---|
| Home | `/` | Hero (imagem B&W, parallax) → Intro → Trabalho selecionado (4 projetos) → Sobre (Maputo → Coimbra) → **Depoimentos** → Filosofia de design → Processo → Ferramentas e prática → **Planos e preços** (conversão de moeda em tempo real) → Contacto (dialog "Começar uma conversa") → Rodapé |
| Case study | `/work/:slug` | ORBITA · SIDMISSA BEAUTY · LUMERA · WALK |
| CMS | `/adminchelton` | Painel (dashboard, leads, media, projetos, site, definições). Conteúdo guardado no browser (localStorage/IndexedDB); exportar/importar JSON. |

Estrutura: `index.html` (head completo + `<div id="root">`), `src/App.tsx` (router, `HeadSync`
que sincroniza `<title>`/description/OG/favicon com o CMS), `src/pages/`, `src/sections/`,
`src/components/`, `src/data/` (conteúdo seed), `src/admin/` (CMS), `src/lib/`, `src/index.css`
(tokens: bg `#F5F5F2`, fg `#111111`, muted `#777777`, accent `#1F3BFF`; Geist / Geist Mono).

## 2. Proveniência do código e alinhamento com o site em produção

- **Base:** export do projeto original `chelton-uiux-designer-portfolio`
  (`valdimiroilidio3/chelton` → `chelton-uiux-designer-portfolio (1).zip`), uma versão anterior
  ao build atualmente em produção (repo privado). Componentes, secções, dados dos projetos e CMS
  foram mantidos tal como estavam.
- **Alinhado com o site em produção (conteúdo visível em cheltonmahoze.vercel.app):**
  Coimbra como base (`site.ts`, `RouteMap`, `LiveClock`), título/descrição do CMS
  ("Chelton Mahoze — Designer UI/UX"), ordem das secções.
- **Re-implementado a partir do conteúdo do site em produção** (o código-fonte original destas
  secções não está disponível neste repositório): `src/sections/Testimonials.tsx` +
  `src/data/testimonials.ts` e `src/sections/Pricing.tsx` + `src/data/pricing.ts` (planos,
  preços-base em EUR, moedas EUR/BRL/USD/MZN/GBP com taxas indicativas em `pricing.ts`).
  O site em produção mostra "1 / 2" depoimentos — só o primeiro está acessível no HTML
  renderizado; o segundo deve ser acrescentado em `src/data/testimonials.ts`.
- **Integrações feitas neste repositório:**
  - `index.html`: `<head>` com favicon/app icons/manifest/OG (ver §3) + fontes Geist; shell anterior removido.
  - `App.tsx` (`HeadSync`): o override de favicon pelo CMS passa a atingir o `<link rel="icon" type="image/svg+xml">`
    (o `<head>` declara ICO + SVG) e passa a usar `site.favicon || site.logo`.
  - `StartProjectDialog`: prop opcional `preset` (plano escolhido nos preços pré-preenche a mensagem);
    link "Continuar no WhatsApp" só com número plausível (`src/lib/whatsapp.ts`), porque o seed do CMS
    traz um placeholder.
  - `Contact.tsx`: link "Falar no WhatsApp" (condicional, como no site em produção).
  - `RouteMap.tsx`: pequena correção de tipos para o `motion` atual (`tsc` limpo).
  - `vercel.json`: rewrite SPA (`/work/*`, `/adminchelton*` → `/index.html`); ficheiros estáticos
    continuam a ser servidos primeiro.
- **Não portado (existia apenas no build mais recente do repo privado):** API serverless
  (`/api/content`, `/api/notify`, `/api/analytics`) e base de dados — aqui o CMS é local ao browser;
  `robots.txt`, `sitemap.xml`, prerender das páginas `/work/*` e `/privacy`;variantes
  `hero-desktop/mobile` em AVIF/WebP (aqui só `hero.jpg`); widgets `BudgetCalculator`,
  `IndustrySelector`, `QuickContactWidget`.

## 3. Favicon, app icons e PWA

**Símbolo oficial:** favicon inline do `index.html` do projeto original — quadrado `#111111`
(rx 14/64) com ponto central `#F5F5F2` (r 9/64). Fonte única: `assets/brand/chelton-mahoze-mark.svg`.

| Ficheiro (`public/`) | Dimensões | Notas |
|---|---|---|
| `favicon.svg` | vetorial | cópia exata do símbolo oficial |
| `favicon.ico` | 16 / 32 / 48 | frames BMP 32-bit (legado) |
| `apple-touch-icon.png` | 180×180 | opaco, sem cantos pré-arredondados (o iOS aplica a máscara) |
| `icon-192.png`, `icon-512.png` | 192, 512 | PWA `any` (marca oficial) |
| `icon-maskable-512.png` | 512×512 | `maskable`: full-bleed, conteúdo na safe zone de 80 % (validada pixel a pixel) |
| `manifest.webmanifest` | — | name = título do site, short_name "Chelton Mahoze", `theme_color`/`background_color` `#F5F5F2`, `start_url` `/`, `display` standalone |

`<head>`: `favicon.ico` + `favicon.svg`, `apple-touch-icon`, `apple-mobile-web-app-capable/title`,
`mobile-web-app-capable`, `application-name`, `theme-color`, manifest, Open Graph/Twitter.
Sem service worker (não há funcionalidade offline). `npm test` valida fontes e `dist/`
(dimensões reais, ICO, manifest ↔ ficheiros, tags sem duplicados, caminhos existentes).

Para trocar o símbolo: substituir `assets/brand/chelton-mahoze-mark.svg` → `npm run icons && npm test`.

## 4. Deploy (Vercel)

- Projeto `cheltonmahoze-portfolio` (equipa ORBITA), preset **Vite**, produção em `main`;
  `npm run build` → `dist/`. Domínios: `chelton-uiux-designer-portfolio.vercel.app`,
  `cheltonmahoze-portfolio-orbita-projetos.vercel.app` (protegidos por SSO da equipa).
- `vercel.json` faz o rewrite SPA; os caminhos dos ícones são absolutos na raiz do domínio.
- Última verificação na Vercel (branch `arena/ee33e418…`, PR #1): build READY;
  produção promovida após o merge (ver histórico do repositório).

## 5. Como testar os ícones

- **iPhone/iPad (Safari):** abrir em HTTPS → Partilhar → *Adicionar ao ecrã inicial* → confirmar
  ícone oficial e nome "Chelton Mahoze". Para atualizar um atalho antigo, remover e voltar a adicionar.
- **Android (Chrome):** abrir em HTTPS → ⋮ → *Instalar aplicação* → confirmar ícone (incl. máscara
  adaptável) e nome.
- **Desktop (Chrome/Edge):** ⋮ → *Instalar* / *Adicionar ao Dock*.

## 6. Limitações e pendentes

- Ícones/PWA **não testados em dispositivos físicos** — apenas por código (dimensões, estrutura, MIME, HTML).
- Os rasters do build privado em produção não puderam ser comparados (SSO); se diferirem do favicon
  inline, substituir a fonte e regenerar.
- Segundo depoimento e página `/privacy` do site em produção não portados (conteúdo/código não acessíveis).
- CMS local ao browser (não sincroniza entre dispositivos nem com a base de dados do site em produção).
- Sem `og:image` (não existe imagem OG oficial neste repositório); `<html lang="en">` mantido como no
  original, embora o conteúdo esteja em português.
- Taxas de câmbio indicativas em `src/data/pricing.ts`; imagens dos projetos **100% locais, com
  aspetos verificados** (thum.io removido): capturas originais do site cheltonm em `src/assets/work/`
  (dimensões medidas nos ficheiros) + artes oficiais do walkfintech, captura opcional via Playwright
  (`npm run capture` → `src/assets/work/captures/`, com prioridade automática no bundle) e fallback
  visual no `ProjectVisual` quando uma imagem não carrega.
  Bundle principal ~554 kB (aviso do Vite; igual ao original).
- `short_name` com 14 caracteres pode ser truncado em alguns launchers Android.
