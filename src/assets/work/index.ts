/**
 * Imagens reais dos projetos — o fluxo já não depende de serviços
 * externos de captura (thum.io removido).
 *
 * Ordem de preferência:
 *  1. capturas locais com Playwright (`npm run capture` → `captures/`);
 *  2. imagens publicadas nos próprios sites (URLs de origem);
 *  3. assets locais confirmados neste repositório (`image-search/`).
 *
 * Contrato de captura: `<slug>-cover` e `<slug>-g0`…`<slug>-g2`
 * (png/jpg/jpeg/webp) em `captures/`. Existindo, têm prioridade sobre o
 * registo abaixo; o `alt` mantém-se o do registo — revê-lo depois de uma
 * captura real. Sem captura e sem imagem registada não se gera substituto:
 * a galeria fica simplesmente menor (o CaseStudy adapta-se) e o
 * ProjectVisual mostra um fallback claro se uma imagem não carregar.
 */

import w4lkCampaign from "../../../image-search/w4lk-walk-your-style-football-lifestyle--3.webp";
import w4lkSneakers from "../../../image-search/w4lk-conjuntos-retro-jerseys-walkfashion-1.jpg";

export type Shot = { src: string; alt: string };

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

/** Captura local tem prioridade; caso contrário, a imagem real registada. */
const pick = (name: string, fallback: Shot): Shot => {
  const local = capture(name);
  return local ? { src: local, alt: fallback.alt } : fallback;
};

/* Registo de imagens reais: URL de origem do próprio site publicado ou
   asset local confirmado no repositório. Nunca screenshots sintéticos. */
const ORIGIN = {
  orbita: {
    cover: {
      src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-DWRuMnN0IIMlVwJRVBJp1n2MlbBQkE.png",
      alt: "Cabeçalho do site ORBITA® — estúdio digital independente.",
    },
    gallery: [
      {
        src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/0d31076c-0980-4b61-a538-f552a2021820-vCLBhIWQ495VBLV9Hy6LVk6tehhspr.png",
        alt: "ORBITA® — interface visual do projeto Walk Card em destaque.",
      },
    ],
  },
  sidmissabeauty: {
    cover: {
      src: "https://sidmissa-beauty.vercel.app/_next/image?url=https%3A%2F%2Fhebbkx1anhila5yf.public.blob.vercel-storage.com%2FSaveClip.App_688406774_17934269715235241_8253931234758740846_n-FMXLVA88tDts8En9ZgWOo8FV2ZhnvU.jpg&w=3840&q=75",
      alt: "Sidmissa Beauty — trabalho de manicure em destaque no cabeçalho.",
    },
    gallery: [
      {
        src: "https://sidmissa-beauty.vercel.app/_next/image?url=https%3A%2F%2Fhebbkx1anhila5yf.public.blob.vercel-storage.com%2FSaveClip.App_684989928_17934269724235241_2052698074586721870_n-2O0mYLjt7XLhkD3Yl6amblgk5BY5xZ.jpg&w=3840&q=75",
        alt: "Unhas em tom nude — trabalho da Sidmissa Beauty.",
      },
      {
        src: "https://sidmissa-beauty.vercel.app/_next/image?url=https%3A%2F%2Fu6iolqisloymwmwg.public.blob.vercel-storage.com%2Fmedia%2F1787862973245-SaveClip.App_711583212_17938770357235241_2369831627592627310_n.jpg&w=3840&q=75",
        alt: "Extensão de pestanas — portfólio Sidmissa Beauty.",
      },
      {
        src: "https://sidmissa-beauty.vercel.app/_next/image?url=https%3A%2F%2Fhebbkx1anhila5yf.public.blob.vercel-storage.com%2FSaveClip.App_688366486_17935537725235241_9211271423545038012_n-IrjPix7u5PEt6tnL23WRYKF1RhaOIy.jpg&w=3840&q=75",
        alt: "Nail art — portfólio Sidmissa Beauty.",
      },
    ],
  },
  lumera: {
    cover: {
      src: "https://v0-lumera-solar.vercel.app/media/hero-aerial.jpg",
      alt: "LUMÉRA — vista aérea de instalação solar em Portugal.",
    },
    gallery: [
      {
        src: "https://v0-lumera-solar.vercel.app/media/sol-residencial.jpg",
        alt: "Moradia portuguesa moderna com painéis solares ao amanhecer.",
      },
      {
        src: "https://v0-lumera-solar.vercel.app/media/sol-empresa.jpg",
        alt: "Cobertura de um armazém industrial coberta por painéis solares à hora dourada.",
      },
      {
        src: "https://v0-lumera-solar.vercel.app/media/proj-aveiro.jpg",
        alt: "Vista aérea de uma cobertura industrial coberta por filas de painéis solares.",
      },
    ],
  },
  walk: {
    cover: {
      src: "https://walkfashion.runable.site/images/hero-desktop-main.webp",
      alt: "Hero do site W4LK — Football Lifestyle Culture com a nova coleção.",
    },
    gallery: [
      {
        src: w4lkSneakers,
        alt: "Sneakers WALK 1948 — produto da marca em fotografia oficial.",
      },
      {
        src: "https://walkfashion.runable.site/images/afro-essence-model.webp",
        alt: "Imagem de campanha da W4LK — estilo urbano e cultura de futebol.",
      },
      {
        src: w4lkCampaign,
        alt: "Passarela da Maputo Fashion Week — visual de moda moçambicana.",
      },
    ],
  },
  walkfintech: {
    cover: {
      src: "https://walkfintech.vercel.app/icon-512.png",
      alt: "Ícone oficial da WALK Fintech — identidade visual do produto.",
    },
    // O site não publica screenshots fotográficos: a galeria fica vazia em
    // vez de inventar capturas — o CaseStudy adapta-se a menos slots.
    gallery: [],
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
