/**
 * Imagens reais dos projetos — 100% LOCAIS, sem serviços externos e
 * sem aspetos por verificar (thum.io removido; nada depende da rede
 * em runtime).
 *
 * Ordem de preferência:
 *  1. capturas locais com Playwright (`npm run capture` → `captures/`);
 *  2. capturas originais do site cheltonm — o site em produção que este
 *     portefólio reproduz (repo `valdimiroilidio3/cheltonm`):
 *     `<slug>-cover.webp` (1600×900) + `<slug>-01..03.webp` (1440×900);
 *  3. artes oficiais do próprio walkfintech (repo `Walkfintech`).
 *
 * Todos os `w`/`h` abaixo foram medidos nos ficheiros (sharp) — os
 * enquadramentos do CaseStudy (capa 16:9, g0 4:3, g1 4:5, g2 21:9)
 * recortam objetos de dimensões conhecidas. Contrato de captura:
 * `<slug>-cover` e `<slug>-g0`…`<slug>-gN` (png/jpg/jpeg/webp) em
 * `captures/`, com prioridade sobre o registo; os `alt` mantêm-se os
 * do registo — revê-los depois de capturas reais.
 */

import lumera01 from "./lumera-01.webp";
import lumera02 from "./lumera-02.webp";
import lumera03 from "./lumera-03.webp";
import lumeraCover from "./lumera-cover.webp";
import orbita01 from "./orbita-01.webp";
import orbita02 from "./orbita-02.webp";
import orbita03 from "./orbita-03.webp";
import orbitaCover from "./orbita-cover.webp";
import sidmissa01 from "./sidmissa-01.webp";
import sidmissa02 from "./sidmissa-02.webp";
import sidmissa03 from "./sidmissa-03.webp";
import sidmissaCover from "./sidmissa-cover.webp";
import walkfintechCard from "./stage-2-card.webp";
import walkfintechCoins from "./stage-2-multicurrency.png";
import walkfintechShield from "./stage-3-shield-v2.png";
import walkfintechHero from "./walk-hero-bg.jpg";
import walk01 from "./walk-01.webp";
import walk02 from "./walk-02.webp";
import walk03 from "./walk-03.webp";
import walkCover from "./walk-cover.webp";

export type Shot = { src: string; alt: string; w: number; h: number };

/** Capturas locais do Playwright, quando existem (glob vazio sem elas). */
const captures = import.meta.glob("./captures/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const capture = (name: string): string | undefined =>
  captures[`./captures/${name}.png`] ??
  captures[`./captures/${name}.jpg`] ??
  captures[`./captures/${name}.jpeg`] ??
  captures[`./captures/${name}.webp`];

/** Captura local tem prioridade; caso contrário, o asset local registado. */
const pick = (name: string, fallback: Shot): Shot => {
  const local = capture(name);
  return local
    ? { src: local, alt: fallback.alt, w: fallback.w, h: fallback.h }
    : fallback;
};

/* Registo de imagens reais — todos os ficheiros vivem no repositório
   (`src/assets/work/`), com dimensões medidas. */
const ORIGIN = {
  orbita: {
    cover: {
      src: orbitaCover,
      alt: "Página inicial do site ORBITA — landing page escura com tipografia de grande escala.",
      w: 1600,
      h: 900,
    },
    gallery: [
      {
        src: orbita01,
        alt: "Página inicial do site ORBITA — hero escuro com tipografia de grande escala.",
        w: 1440,
        h: 900,
      },
      {
        src: orbita02,
        alt: "Secção de projetos do site ORBITA, com lista editorial de trabalhos.",
        w: 1440,
        h: 900,
      },
      {
        src: orbita03,
        alt: "Tabela de preços do site ORBITA — planos e valores.",
        w: 1440,
        h: 900,
      },
    ],
  },
  sidmissabeauty: {
    cover: {
      src: sidmissaCover,
      alt: "Página inicial do site SIDMISSA BEAUTY.",
      w: 1600,
      h: 900,
    },
    gallery: [
      {
        src: sidmissa01,
        alt: "Página inicial do site SIDMISSA BEAUTY — hero com fotografia e tipografia serifada.",
        w: 1440,
        h: 900,
      },
      {
        src: sidmissa02,
        alt: "Galeria de trabalhos do site SIDMISSA BEAUTY, com filtros por serviço.",
        w: 1440,
        h: 900,
      },
      {
        src: sidmissa03,
        alt: "Secção de informações e marcação do site SIDMISSA BEAUTY.",
        w: 1440,
        h: 900,
      },
    ],
  },
  lumera: {
    cover: {
      src: lumeraCover,
      alt: "Página inicial do site LUMERA — energia solar em Portugal.",
      w: 1600,
      h: 900,
    },
    gallery: [
      {
        src: lumera01,
        alt: "Página inicial do site LUMERA — hero solar com tipografia de grande escala.",
        w: 1440,
        h: 900,
      },
      {
        src: lumera02,
        alt: "Portfólio de projetos solares do site LUMERA, com imagens reais.",
        w: 1440,
        h: 900,
      },
      {
        src: lumera03,
        alt: "Secção de engenharia e diferenciais do site LUMERA.",
        w: 1440,
        h: 900,
      },
    ],
  },
  walk: {
    cover: {
      src: walkCover,
      alt: "Página inicial do site W4LK — hero Football Lifestyle Culture com a nova coleção.",
      w: 1600,
      h: 900,
    },
    gallery: [
      {
        src: walk01,
        alt: "Hero noturno do site W4LK — campanha Football Lifestyle Culture.",
        w: 1440,
        h: 900,
      },
      {
        src: walk02,
        alt: "Secção Retro Legends do site W4LK — camisolas retro com corte moderno.",
        w: 1440,
        h: 900,
      },
      {
        src: walk03,
        alt: "Secção Match Day Ready do site W4LK — campanha técnica, cultura e estilo.",
        w: 1440,
        h: 900,
      },
    ],
  },
  walkfintech: {
    cover: {
      src: walkfintechHero,
      alt: "WALK Fintech — cartão WALK em destaque no hero do site.",
      w: 1376,
      h: 768,
    },
    gallery: [
      {
        src: walkfintechCard,
        alt: "Cartões WALK — arte oficial dos formatos físico e virtual.",
        w: 960,
        h: 768,
      },
      {
        src: walkfintechShield,
        alt: "Segurança WALK — escudo de verificação, arte oficial do site.",
        w: 1408,
        h: 768,
      },
      {
        src: walkfintechCoins,
        alt: "Contas em quatro moedas — globo EUR, USD, GBP e MZN, arte oficial do site.",
        w: 1408,
        h: 768,
      },
    ],
  },
};

export const shots = {
  orbita: {
    cover: pick("orbita-cover", ORIGIN.orbita.cover),
    gallery: ORIGIN.orbita.gallery.map((s, i) => pick(`orbita-g${i}`, s)),
  },
  sidmissabeauty: {
    cover: pick("sidmissabeauty-cover", ORIGIN.sidmissabeauty.cover),
    gallery: ORIGIN.sidmissabeauty.gallery.map((s, i) => pick(`sidmissabeauty-g${i}`, s)),
  },
  lumera: {
    cover: pick("lumera-cover", ORIGIN.lumera.cover),
    gallery: ORIGIN.lumera.gallery.map((s, i) => pick(`lumera-g${i}`, s)),
  },
  walk: {
    cover: pick("walk-cover", ORIGIN.walk.cover),
    gallery: ORIGIN.walk.gallery.map((s, i) => pick(`walk-g${i}`, s)),
  },
  walkfintech: {
    cover: pick("walkfintech-cover", ORIGIN.walkfintech.cover),
    gallery: ORIGIN.walkfintech.gallery.map((s, i) => pick(`walkfintech-g${i}`, s)),
  },
};
