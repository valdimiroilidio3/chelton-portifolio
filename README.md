# chelton-portifolio

Portfólio de **Chelton Mahoze — UI/UX Designer** (Vite + ficheiros estáticos em `public/`).
Este repositório contém atualmente a **camada completa de favicon, app icons e PWA**
(favicon de separador, favoritos/atalhos, ecrã inicial iOS, instalação Android,
janela de app instalada, manifest e metadados de identidade), pronta a receber o
resto do site.

```bash
npm install
npm run dev       # desenvolvimento (http://localhost:5173)
npm run build     # build de produção → dist/
npm run preview   # serve dist/ localmente
npm run icons     # regenera TODOS os rasters a partir de assets/brand/*.svg
npm test          # validação automatizada (fontes +, se existir, dist/)
```

---

## 1. Diagnóstico inicial (auditoria)

| Item | Estado encontrado |
|---|---|
| Framework / routing | **Nenhum** — repositório vazio (só `README.md`). O projeto Vercel `cheltonmahoze-portfolio` está ligado a este repositório com o preset *Vite* (branch `main`, Node 24). |
| Deploy atual | O deploy de produção do commit inicial (`bab32ae`) terminou em **ERROR** (nada para construir). O site real continua a ser servido por um deploy antigo. |
| Site real | Vive no repositório privado `cheltonmahoze/chelton-uiux-designer-portfolio` (React + Vite + TS, CMS próprio em `src/admin`), deploy protegido por SSO da Vercel. Esse build tem `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `og-image.*`, `robots.txt`, `sitemap.xml` — mas **sem `manifest`, sem favicon SVG e sem ícones PWA 192/512**. |
| Logótipo / símbolo oficial | Não existia nenhum ficheiro de marca neste repositório. Ver §2. |
| Favicon / app icons / manifest | Não existiam. |
| Metadados SEO | Não existiam neste repositório; os do site real (título, descrição, `theme-color`) foram preservados tal e qual (ver §5). |
| Service worker / cache | Não existe (nem foi adicionado — não há funcionalidade offline). |

**Causa raiz:** não havia qualquer implementação de ícones/metadados neste repositório e,
no site em produção, a implementação existente cobre apenas favicon + Apple Touch Icon
(sem manifest, sem vetorial, sem 192/512). A solução abaixo cobre todos os contextos.

## 2. Identidade visual — origem do ícone

Não foi inventado nenhum símbolo. A fonte é o **favicon oficial do próprio portfólio**:
o `index.html` do projeto original (`chelton-uiux-designer-portfolio`) declara, inline,
este SVG como ícone do site:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#111111"/>
  <circle cx="32" cy="32" r="9" fill="#F5F5F2"/>
</svg>
```

- Quadrado escuro `#111111` (raio 14/64 ≈ 22 %) com ponto central `#F5F5F2` (diâmetro 28 %).
- Cores, proporções e composição **preservadas exatamente**; é a única fonte de verdade:
  `assets/brand/chelton-mahoze-mark.svg` → `npm run icons` gera todos os rasters.
- Cores do sistema (tokens do `src/index.css` original): fundo `#F5F5F2`, texto `#111111`,
  acento `#1F3BFF`, tipografia Geist / Geist Mono.

> Nota de proveniência: o build em produção (repo privado) usa ficheiros raster
> (`favicon.ico`, `apple-touch-icon.png`) que **não foi possível inspecionar** (deploy
> protegido por SSO). Se esses ficheiros usarem um símbolo diferente deste, basta
> substituir `assets/brand/chelton-mahoze-mark.svg` pelo oficial e correr `npm run icons && npm test`.

## 3. Ficheiros criados / alterados

| Ficheiro | Finalidade |
|---|---|
| `assets/brand/chelton-mahoze-mark.svg` | **Fonte oficial** do símbolo (nova) |
| `public/favicon.svg` | Favicon vetorial (cópia exata da fonte) |
| `public/favicon.ico` | ICO multi-tamanho **16 / 32 / 48** (frames BMP 32-bit, compatibilidade legada) |
| `public/apple-touch-icon.png` | **180×180**, opaco, sem cantos pré-arredondados (o iOS aplica a máscara) |
| `public/icon-192.png`, `public/icon-512.png` | PWA `purpose: any` (símbolo oficial com os cantos arredondados) |
| `public/icon-maskable-512.png` | PWA `purpose: maskable` (fundo *full-bleed* `#111111`, conteúdo na *safe zone* de 80 %) |
| `public/manifest.webmanifest` | Identidade PWA (nome, nome curto, cores, ícones, `start_url`) |
| `index.html` | Ponto de entrada Vite com **todo o `<head>`** (favicon, Apple, PWA, OG/Twitter) + shell mínimo com os tokens da marca |
| `scripts/generate-icons.mjs` | Gera todos os rasters a partir do SVG oficial (`sharp`/librsvg) |
| `scripts/validate-icons.mjs` | Testes automatizados (`npm test`): 108 verificações (ver §6) |
| `package.json`, `package-lock.json` | `vite` (build) e `sharp` (geração de ícones) como `devDependencies`; scripts `icons`/`test` |
| `vite.config.mjs` | Apenas `host`/`allowedHosts` para o preview local; não altera o build |
| `.gitignore` | `node_modules/`, `dist/`, `.vercel/` |

Não foram alterados: autenticação, base de dados, pagamentos, lógica de negócio (não existem
aqui) nem o design do site real.

## 4. Formatos e dimensões gerados

| Ficheiro | Dimensões reais | Modo de cor | Cantos | Uso |
|---|---|---|---|---|
| `favicon.svg` | vetorial (viewBox 64) | — | arredondados (rx 14) | separadores modernos (Chrome, Firefox, Safari ≥ 12, Edge), ícone SVG no manifest |
| `favicon.ico` | 16, 32, 48 | BMP 32-bit BGRA + máscara AND | arredondados | separadores legados, favoritos |
| `apple-touch-icon.png` | 180×180 | RGB, **sem alpha** | retos (full-bleed) | ecrã inicial iPhone/iPad, Spotlight |
| `icon-192.png` | 192×192 | RGBA | arredondados | instalação PWA, janela de app |
| `icon-512.png` | 512×512 | RGBA | arredondados | instalação PWA, splash, loja/geridor |
| `icon-maskable-512.png` | 512×512 | RGB, sem alpha | retos (full-bleed) | ícones adaptáveis Android (máscaras círculo/rounded/squircle) |

O ícone *maskable* foi **desenhado para o efeito**: fundo opaco até aos cantos e conteúdo
(ponto de raio 14 %) inteiramente dentro do círculo de *safe zone* (80 %). Esta condição é
verificada pixel a pixel pelo `npm test`.

## 5. Metadados e manifest configurados (`index.html` + `manifest.webmanifest`)

- `favicon.ico` (`sizes="32x32"`) + `favicon.svg` (`type="image/svg+xml"`) — sem duplicados,
  sem `shortcut icon` obsoleto.
- `apple-touch-icon` → `/apple-touch-icon.png`; `apple-mobile-web-app-capable=yes`;
  `apple-mobile-web-app-status-bar-style=default`; `apple-mobile-web-app-title="Chelton Mahoze"`.
- `manifest.webmanifest`: `name` "Chelton Mahoze — UI/UX Designer" (igual ao `<title>`),
  `short_name` "Chelton Mahoze", `start_url`/`scope`/`id` "/", `display` standalone,
  `lang` en (igual ao `<html lang>` do site real), `theme_color` = `background_color` = `#F5F5F2`
  (o `theme-color` original), ícones 192/512 `any` + SVG `any` + 512 `maskable`.
- `mobile-web-app-capable=yes`, `application-name="Chelton Mahoze"`.
- SEO preservado do site real: `<title>`, `meta description` (texto original), `theme-color`.
  Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`) e Twitter Card derivados
  do mesmo texto. **Sem `og:image`** — não existe imagem OG oficial neste repositório
  (no site real é `/og-image.jpg`; adicionar quando o site for integrado).
- Sem service worker (não há funcionalidade offline; não foi declarada nenhuma).

## 6. Testes executados (resultados reais)

```bash
node --check scripts/*.mjs          # sintaxe OK
npm run icons                       # gera os 6 ficheiros a partir do SVG oficial
npm test                            # 90 passed, 0 failed (fontes)
npm run build                       # vite v7.3.8 → dist/ (8 ficheiros), 87 ms
npm test                            # 108 passed, 0 failed (fontes + dist/)
```

O `npm test` verifica: SVG oficial bem formado, sem scripts/handlers/referências externas e
rasterizável; assinatura PNG, dimensões, modo de cor, opacidade, cantos, ponto central e
safe zone do maskable; estrutura do ICO (ICONDIR, 3 frames 16/32/48, 32-bit, offsets);
`public/favicon.svg` idêntico à fonte; manifest JSON válido, campos obrigatórios, cada ícone
existe com `sizes`/`type`/`purpose` coerentes com o ficheiro real, presença de 192/512/maskable;
`index.html` com exatamente um `manifest` e um `apple-touch-icon`, ICO + SVG declarados, sem
`<link>` duplicados, todos os `href` existentes, `theme-color`/`short_name`/`lang` coerentes com
o manifest, Open Graph/Twitter presentes, sem caminhos locais de desenvolvimento; e, com `dist/`
presente, que o output do build contém os mesmos ficheiros byte a byte e as mesmas tags.

Avisos (não bloqueantes): `short_name` com 14 caracteres (alguns launchers Android truncam
para ~12 — ver §9); ausência de `og:image` (ver §5).

Verificações independentes adicionais: `identify public/favicon.ico` → `16x16, 32x32, 48x48`
(PaletteAlpha); inspeção visual de 512/192/180 e das frames 16/32/48 em fundo claro e escuro.

**HTTP (servidor local `vite preview` sobre `dist/`):**

| URL | Status | Content-Type |
|---|---|---|
| `/` | 200 | text/html |
| `/favicon.ico` | 200 | image/x-icon |
| `/favicon.svg` | 200 | image/svg+xml |
| `/apple-touch-icon.png` | 200 | image/png |
| `/icon-192.png` | 200 | image/png |
| `/icon-512.png` | 200 | image/png |
| `/icon-maskable-512.png` | 200 | image/png |
| `/manifest.webmanifest` | 200 | application/manifest+json (JSON parseado via HTTP; 4 ícones) |

Lint / TypeScript: não aplicável (não há código TS/JSX nem configuração de lint no repositório;
os scripts `.mjs` são verificados com `node --check`). Testes automatizados pré-existentes: não havia.

## 7. Deploy (Vercel) e caminhos

- Projeto Vercel `cheltonmahoze-portfolio` (equipa ORBITA), preset **Vite**, branch de
  produção `main`, sem `base`/subcaminho: os caminhos absolutos (`/favicon.ico`, …) resolvem
  na raiz do domínio. Se um dia for definido `base` no Vite, o Vite reescreve os `href` de
  `public/` no `index.html` durante o build.
- `npm run build` → `vite build` → `dist/` (output default do preset). Não foi necessário
  `vercel.json` nem alterar a infraestrutura. `node_modules/` e `dist/` estão no `.gitignore`.
- Vercel serve ficheiros estáticos com `cache-control: public, max-age=0, must-revalidate`,
  pelo que não há favicons desatualizados em cache; não existe service worker.
- O deploy de produção só acontece após merge em `main` (não feito — requer autorização).

**Verificação na Vercel (branch `arena/ee33e418-chelton-portifolio`, PR #1):** deploy de preview
`dpl_2oBbNvzaFVE6Dx3mqDLcA9CrJigi` → estado **READY**; o log mostra `npm run build` →
`vite v7.3.8` → `✓ built in 85ms` → `Deployment completed`
(`https://cheltonmahoze-portfolio-kuc21r6i5-orbita-projetos.vercel.app`). O deploy anterior de
`main` (repositório vazio) tinha falhado com `Command "vite build" exited with 127`.
O preview está protegido por SSO da equipa, pelo que o conteúdo servido **não foi verificado
por HTTP a partir do agente** — a verificação HTTP/MIME foi feita sobre o mesmo `dist/` em local.

## 8. Como testar

**iPhone / iPad (Safari)** 1) Abrir o site em HTTPS. 2) Partilhar → *Adicionar ao ecrã inicial*.
3) Confirmar que o atalho usa o símbolo oficial e o nome "Chelton Mahoze". 4) Abrir o atalho:
deve abrir sem o chrome do Safari (`apple-mobile-web-app-capable`). Para atualizar um atalho
antigo, remover e voltar a adicionar (o iOS faz cache do ícone).

**Android (Chrome)** 1) Abrir o site em HTTPS. 2) Menu ⋮ → *Instalar aplicação* / *Adicionar ao
ecrã inicial*. 3) Confirmar ícone (incluindo com máscara adaptável) e nome. Em Lighthouse,
a auditoria PWA deve mostrar manifest válido e ícones 192/512.

**Desktop (Chrome/Edge)** Menu ⋮ → *Instalar* / *Adicionar ao Dock*: a janela usa os ícones do
manifest. Testar também o favicon em separadores claros e escuros.

## 9. Limitações e validações pendentes

- **Não foi testado em iPhone/iPad/Android físicos** nem em Safari/Chrome reais — apenas por
  código (dimensões, estrutura, MIME, HTML). O fluxo de *Adicionar ao ecrã inicial* e o prompt
  de instalação PWA têm de ser confirmados num dispositivo.
- O símbolo usado é o favicon inline do `index.html` do projeto original (ver §2); os rasters
  do build privado de produção não puderam ser comparados (SSO). Se diferirem, substituir a fonte
  e regenerar.
- `short_name` "Chelton Mahoze" (14 car.) pode ser truncado em alguns launchers Android;
  se preferir, mudar para "Chelton" em `manifest.webmanifest` **e** em `apple-mobile-web-app-title`.
- Sem `og:image` (não há imagem OG oficial neste repositório).
- `<html lang="en">` foi mantido tal como no site real, embora o conteúdo do portfólio esteja
  em português; ajustar `lang` (HTML e manifest) em conjunto se for caso disso.
- Sem service worker / offline (intencional).

## 10. Integrar com o site real (quando o código do portfólio entrar neste repositório)

1. Manter este `<head>` (ou fundir com o do site) — não duplicar tags `icon`/`manifest`.
2. Manter `public/` como está; o Vite copia-o para a raiz do `dist/`.
3. O `App.tsx` do site real faz `document.querySelector('link[rel="icon"]').href = content.site.logo`
   quando o CMS define um logótipo: passa a existir mais de um `link[rel="icon"]`; ajustar o
   seletor para `link[rel="icon"][type="image/svg+xml"]` (ou atualizar todos).
4. Adicionar `og:image` → `/og-image.jpg` quando a imagem existir em `public/`.
5. Correr `npm test` (e `npm run icons` se o símbolo mudar) antes de publicar.
