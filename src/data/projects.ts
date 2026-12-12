/**
 * Dados centralizados dos projetos. A secção de trabalho e as páginas de
 * case study são geradas a partir desta lista. As imagens são capturas de
 * ecrã reais dos sites publicados.
 */
import { shots } from "@/assets/work";

export type ProjectImage = {
  src: string;
  alt: string;
  w: number;
  h: number;
};

export type ProjectLayout = "full" | "right" | "left" | "center";

export interface Project {
  slug: keyof typeof shots;
  index: string;
  title: string;
  category: string;
  year: string;
  url: string;
  summary: string;
  layout: ProjectLayout;
  objectPosition?: string;
  tone: "dark" | "light";
  palette: { name: string; hex: string }[];
  fragment: { kicker: string; title: string; action: string };
  cover: ProjectImage;
  gallery: ProjectImage[];
  meta: { role: string; type: string; stack: string[] };
  study: {
    overview: string[];
    problem: string[];
    approach: string[];
    design: string[];
    interaction: string[];
    result: string[];
  };
  /**
   * Case study — statement editorial grande e destaques de produto,
   * apresentados na banda de impacto pós-cover (campo-gated: sem
   * estes campos a página mantém o render atual).
   */
  statement?: string;
  highlights?: { value: string; label: string }[];
}

const COVER = { w: 1600, h: 900 };
const SHOT = { w: 1200, h: 900 };

export const projects: Project[] = [
  {
    slug: "orbita",
    index: "01",
    title: "ORBITA",
    category: "Estúdio Digital / UI/UX",
    year: "2026",
    url: "https://v0-orbita-site.vercel.app/",
    summary:
      "Um estúdio digital independente a explorar experiências web premium para negócios modernos.",
    layout: "full",
    objectPosition: "center 30%",
    tone: "dark",
    palette: [
      { name: "Preto", hex: "#0E0E0E" },
      { name: "Lima", hex: "#C6F24E" },
      { name: "Papel", hex: "#F5F5F2" },
    ],
    fragment: {
      kicker: "Estúdio",
      title: "Sites que trabalham pelo seu negócio.",
      action: "Iniciar um projeto",
    },
    cover: { src: shots.orbita.cover, alt: "Página inicial do site ORBITA — landing page escura com tipografia gigante.", ...COVER },
    gallery: [
      { src: shots.orbita.shots[0], alt: "Secção de serviços do site ORBITA.", ...SHOT },
      { src: shots.orbita.shots[1], alt: "Secção de projetos do site ORBITA.", ...SHOT },
      { src: shots.orbita.shots[2], alt: "Secção final e rodapé do site ORBITA.", ...SHOT },
    ],
    meta: {
      role: "Design & Desenvolvimento",
      type: "Conceito · Projeto pessoal",
      stack: ["Figma", "Next.js", "Tailwind CSS", "Framer Motion"],
    },
    study: {
      overview: [
        "A ORBITA é um conceito próprio para um estúdio digital independente — o tipo de estúdio que eu gostaria de construir: pequeno, deliberado e obcecado com o detalhe.",
        "O site tinha de comunicar um ponto de vista, não uma lista de serviços. Cada secção foi tratada como uma afirmação.",
      ],
      problem: [
        "A maioria dos sites de estúdios parece igual: as mesmas grelhas, as mesmas promessas, a mesma hero. O desafio era fazer com que um estúdio parecesse um objeto editorial com uma voz clara, sem deixar de ser, obviamente, um negócio que se pode contratar.",
      ],
      approach: [
        "Comecei pela tipografia e pelo ritmo antes de tocar em qualquer imagem. Títulos enormes, muito espaço em branco e um ritmo lento e cinematográfico das secções definiram o tom.",
        "O conteúdo foi reduzido ao essencial: aquilo em que o estúdio acredita, o que faz e como iniciar uma conversa.",
      ],
      design: [
        "Paleta quase monocromática com um acento em lima, usado apenas onde é preciso atenção.",
        "Uma grotesk contemporânea em tamanhos extremos — tracking apertado no display, mais aberto nas etiquetas.",
        "Visuais de largura total a alternar com colunas de texto estreitas para criar respiração.",
      ],
      interaction: [
        "Revelações guiadas pelo scroll com springs curtas e físicas.",
        "Botões magnéticos e estados de hover que respondem ao cursor.",
        "Navegação que se mantém minimal e translúcida, sem competir com o conteúdo.",
      ],
      result: [
        "O resultado é um site de estúdio que se lê como um manifesto — silencioso, confiante e claramente art-directed. Tornou-se a base para a forma como abordo cada projeto seguinte.",
      ],
    },
  },
  {
    slug: "sidmissabeauty",
    index: "02",
    title: "SIDMISSA BEAUTY",
    category: "Beleza / E-commerce / UI/UX",
    year: "2025",
    url: "https://sidmissa-beauty.vercel.app/",
    summary:
      "Uma experiência de e-commerce de beleza construída em torno da suavidade, da luz e do detalhe do produto.",
    layout: "right",
    objectPosition: "center 35%",
    tone: "light",
    palette: [
      { name: "Linho", hex: "#EFE7DE" },
      { name: "Argila", hex: "#C9A78E" },
      { name: "Cacau", hex: "#3A2A22" },
    ],
    fragment: {
      kicker: "Skincare · 30 ml",
      title: "Sérum hidratante com vitamina C.",
      action: "Adicionar ao cesto",
    },
    cover: { src: shots.sidmissabeauty.cover, alt: "Página inicial do site SIDMISSA BEAUTY.", ...COVER },
    gallery: [
      { src: shots.sidmissabeauty.shots[0], alt: "Secção de produtos do site SIDMISSA BEAUTY.", ...SHOT },
      { src: shots.sidmissabeauty.shots[1], alt: "Secção editorial do site SIDMISSA BEAUTY.", ...SHOT },
      { src: shots.sidmissabeauty.shots[2], alt: "Secção final do site SIDMISSA BEAUTY.", ...SHOT },
    ],
    meta: {
      role: "UI/UX Design · Front-end",
      type: "Conceito · Projeto pessoal",
      stack: ["Figma", "Next.js", "Tailwind CSS", "Framer Motion"],
    },
    study: {
      overview: [
        "A Sidmissa Beauty é uma experiência exploratória de e-commerce para uma marca de beleza. O objetivo era fazer com que comprar parecesse folhear uma prateleira bem iluminada: calmo, tátil e sem pressa.",
      ],
      problem: [
        "O e-commerce de beleza costuma ser barulhento — banners, descontos, contagens decrescentes. Quis explorar o oposto: uma interface que dá um passo atrás e deixa a textura, a luz e a fotografia de produto convencerem.",
      ],
      approach: [
        "Construí a experiência em torno de alguns momentos: descobrir um produto, compreendê-lo e adicioná-lo ao cesto. Cada momento foi desenhado para parecer suave e deliberado.",
        "Neutros quentes, imagens de produto generosas e uma escrita curta e sensorial substituíram a habitual camada promocional.",
      ],
      design: [
        "Uma paleta quente e de baixo contraste, ancorada em off-white e tons de pele.",
        "Crops de produto grandes e editoriais com muito espaço negativo.",
        "Cartões de produto que se comportam como objetos: elevam-se subtilmente, revelam detalhe e voltam a assentar.",
      ],
      interaction: [
        "Revelações em hover com springs suaves nos cartões de produto.",
        "Um cesto discreto e permanente que só se expande quando é preciso.",
        "Transições de imagem que mantêm a continuidade espacial entre listagem e página de produto.",
      ],
      result: [
        "Uma exploração de e-commerce mais próxima de um lookbook do que de uma loja — e a prova de que a contenção também pode ser comercial.",
      ],
    },
  },
  {
    slug: "lumera",
    index: "03",
    title: "LUMERA",
    category: "Energia Renovável / Experiência Digital",
    year: "2025",
    url: "https://v0-lumera-solar.vercel.app/",
    summary:
      "Uma experiência digital para um conceito de energia solar — transformar a luz numa interface calma e confiante.",
    layout: "left",
    objectPosition: "center 30%",
    tone: "light",
    palette: [
      { name: "Noite", hex: "#14213D" },
      { name: "Sol", hex: "#F2B84B" },
      { name: "Bruma", hex: "#F4F1EA" },
    ],
    fragment: {
      kicker: "Solar residencial",
      title: "Alimente a sua casa com a luz que já tem.",
      action: "Simular poupança",
    },
    cover: { src: shots.lumera.cover, alt: "Página inicial do site LUMERA — energia solar em Portugal.", ...COVER },
    gallery: [
      { src: shots.lumera.shots[0], alt: "Secção de soluções do site LUMERA.", ...SHOT },
      { src: shots.lumera.shots[1], alt: "Secção 'como funciona' do site LUMERA.", ...SHOT },
      { src: shots.lumera.shots[2], alt: "Secção de projetos do site LUMERA.", ...SHOT },
    ],
    meta: {
      role: "UI/UX Design · Front-end",
      type: "Conceito · Projeto pessoal",
      stack: ["Figma", "Next.js", "Tailwind CSS", "Framer Motion"],
    },
    study: {
      overview: [
        "A Lumera é um conceito para uma empresa de energia solar. O briefing que impus a mim próprio: fazer com que a energia renovável parecesse premium e humana, e não técnica e fria.",
      ],
      problem: [
        "Os sites de energia tendem a esconder a experiência sob jargão e imagens de stock. O desafio era explicar um produto técnico com clareza, mantendo uma atmosfera quente e otimista.",
      ],
      approach: [
        "Usei a luz como metáfora central — na fotografia, no ritmo das secções e na forma como o conteúdo se revela à medida que se faz scroll.",
        "A informação foi estruturada numa progressão clara: porquê solar, como funciona, o que é preciso para começar.",
      ],
      design: [
        "Uma paleta de azul profundo e luz solar quente, com muito espaço neutro entre ambos.",
        "Fotografia grande e cinematográfica de painéis e céu, com crops apertados.",
        "Hierarquia tipográfica que torna a informação complexa fácil de percorrer.",
      ],
      interaction: [
        "Revelações progressivas que seguem a ordem de leitura.",
        "Um fluxo de simulação simples e guiado, com feedback imediato.",
        "Parallax subtil na imagem para acrescentar profundidade sem distrair.",
      ],
      result: [
        "Uma experiência digital calma e credível para uma categoria que raramente recebe este nível de atenção ao detalhe.",
      ],
    },
  },
  {
    slug: "walk",
    index: "04",
    title: "W4LK — Walk Your Style",
    category: "Moda / E-commerce / UI/UX",
    year: "2025",
    url: "https://walkfashion.runable.site/",
    summary:
      "Uma experiência de e-commerce para a W4LK — Walk Your Style: moda urbana e cultura de futebol moçambicana, do treino ao retro drop.",
    layout: "center",
    objectPosition: "center 35%",
    tone: "light",
    palette: [
      { name: "Carvão", hex: "#111111" },
      { name: "Névoa", hex: "#E8E8E6" },
      { name: "Osso", hex: "#F5F5F2" },
    ],
    fragment: {
      kicker: "Nova Coleção · W4LK™",
      title: "Football Lifestyle Culture.",
      action: "Ver coleção",
    },
    cover: {
      src: shots.walk.cover,
      alt: "Página inicial do site W4LK — hero Football Lifestyle Culture.",
      ...COVER,
    },
    gallery: [
      {
        src: "https://walkfashion.runable.site/images/hero-desktop-main.webp",
        alt: "Hero do site W4LK — Football Lifestyle Culture com a nova coleção.",
        w: 1600,
        h: 900,
      },
      {
        src: "https://walkfashion.runable.site/images/afro-essence-model.webp",
        alt: "Campanha Retro Legends da W4LK — camisolas retro com corte moderno.",
        w: 1200,
        h: 1500,
      },
      {
        src: shots.walk.shots[2],
        alt: "Vista geral do site W4LK — coleções e produtos da loja.",
        ...SHOT,
      },
    ],
    meta: {
      role: "UI/UX Design · Art Direction",
      type: "Conceito · Projeto pessoal",
      stack: ["Figma", "React", "Tailwind CSS", "GSAP"],
    },
    study: {
      overview: [
        "A W4LK — Walk Your Style é uma marca moçambicana de moda urbana ancorada na cultura de futebol: equipamentos, conjuntos e acessórios para quem vive o futebol dentro e fora de campo.",
        "O projeto traduz esse posicionamento numa loja online — da descoberta da coleção ao carrinho — mantendo a atitude de rua e a mentalidade de campeão do manifesto em cada ecrã.",
      ],
      problem: [
        "Moda de futebol e comércio costumam ser tratados em separado: uma loja de equipamentos esquece a cultura, um site de marca esquece a compra. O desafio era construir uma experiência editorial e comercial ao mesmo tempo — dar peso à identidade W4LK sem complicar explorar um produto e comprá-lo.",
      ],
      approach: [
        "Estruturei a experiência em três momentos: descobrir a cultura (hero, manifesto e marquee), explorar os produtos (coleções e fichas) e concluir a compra (carrinho, valores e contacto direto).",
        "A loja organiza-se em torno das coleções reais da marca — Conjuntos, Treino & Técnico, Retro Legends e New In — para que cada caminho de compra comece numa categoria reconhecível.",
      ],
      design: [
        "Manifesto como sistema: «estética de túnel, técnica de rua, mentalidade de campeão» define o tom que a página abre e mantém.",
        "Hero em tipografia display caixa alta sobre fotografia de campanha, com marquee contínuo a comunicar os argumentos da marca — envio grátis, retro jerseys, edições limitadas.",
        "Duplicidade assumida: Treino & Técnico ao lado de Retro Legends — product shots limpos contra editorial de camisolas retro.",
        "Padrão gráfico próprio como textura entre secções e cartões de produto com selos (Essencial, Pro, Premium, Retro) que hierarquizam a oferta.",
      ],
      interaction: [
        "Fichas de produto com fotografia, categoria, selo e preço em metical — com a ação de compra sempre à mão.",
        "Carrinho acessível de qualquer ponto da loja, com estado vazio que convida a explorar.",
        "Páginas de produto individuais e filtros por marca (Nike, adidas, PUMA) dentro do mesmo sistema visual.",
        "Contacto direto via WhatsApp e newsletter «Fica a Par» para drops e edições limitadas — os canais reais desta marca.",
        "Experiência responsiva, do desktop ao telemóvel — a loja acompanha o comprador em qualquer ecrã.",
      ],
      result: [
        "O resultado é uma loja que comunica a cultura W4LK do primeiro scroll ao carrinho — identidade e compra a funcionar como uma só experiência, coerente com uma marca que se apresenta como armadura para quem respira futebol.",
      ],
    },
  },
  {
    slug: "walkfintech",
    index: "05",
    title: "WALK Fintech",
    category: "Fintech / Produto / UI/UX",
    year: "2026",
    url: "https://walkfintech.vercel.app/",
    summary:
      "O teu dinheiro, ao teu ritmo — contas em EUR, USD, GBP e MZN, cartão WALK e movimentos com ledger auditável, em ambiente de demonstração.",
    layout: "full",
    objectPosition: "center 35%",
    tone: "light",
    palette: [
      { name: "Carvão", hex: "#111111" },
      { name: "Névoa", hex: "#E8E8E6" },
      { name: "Osso", hex: "#F5F5F2" },
    ],
    statement: "O teu dinheiro. O teu cartão. O teu controlo.",
    highlights: [
      {
        value: "4",
        label: "moedas na conta — EUR, USD, GBP e MZN, com conversão integrada.",
      },
      {
        value: "3",
        label: "formatos de cartão — físico, virtual e descartável, com limites por cartão.",
      },
      {
        value: "60s",
        label: "cotações validadas de 60 segundos antes de cada confirmação.",
      },
    ],
    fragment: {
      kicker: "WALK Fintech",
      title: "O teu dinheiro. O teu cartão.",
      action: "Obter o cartão",
    },
    cover: {
      src: shots.walkfintech.cover,
      alt: "Landing page da WALK Fintech — O teu dinheiro. O teu cartão. O teu controlo.",
      ...COVER,
    },
    /* Páginas interiores reais do produto (parâmetros thum.io já
       comprovados: width/1600 + crop/1000) — cobrem as três âncoras
       do estudo: contas, cartões e segurança. */
    gallery: [
      {
        src: "https://image.thum.io/get/width/1600/crop/1000/wait/6/noanimate/https://walkfintech.vercel.app/contas",
        alt: "Página de contas da WALK Fintech — quatro moedas ativas e simulador de câmbio.",
        ...SHOT,
      },
      {
        src: "https://image.thum.io/get/width/1600/crop/1000/wait/6/noanimate/https://walkfintech.vercel.app/cartoes",
        alt: "Página de cartões da WALK Fintech — três formatos, planos e personalização.",
        ...SHOT,
      },
      {
        src: "https://image.thum.io/get/width/1600/crop/1000/wait/6/noanimate/https://walkfintech.vercel.app/seguranca",
        alt: "Página de segurança da WALK Fintech — sessões, passkeys e integridade contabilística.",
        ...SHOT,
      },
    ],
    meta: {
      role: "UI/UX Design · Art Direction",
      type: "Conceito · Projeto pessoal",
      stack: ["Figma", "React", "Tailwind CSS", "GSAP"],
    },
    study: {
      overview: [
        "A WALK é uma plataforma financeira em modo de demonstração — contas multimoeda, cartões e movimentos reunidos numa única app, desenhada para o dia a dia sem atrito visual nem operações escondidas.",
        "A transparência é o princípio do produto: saldos em EUR, USD, GBP e MZN, cartão físico, virtual ou descartável e um ledger de dupla entrada que mostra cada movimento.",
      ],
      problem: [
        "As interfaces financeiras costumam ou esconder a informação atrás de menus, ou exibi-la com barulho demais. O desafio da WALK foi tornar operações complexas — moedas, cartões, limites e sessões — legíveis à primeira vista, sem perder o rigore de um sistema com contabilidade de dupla entrada.",
      ],
      approach: [
        "Estruturei a experiência em torno do controlo: aceder à conta, criar e gerir o cartão e acompanhar cada movimento. O percurso de três passos — registo com PIN, carregamento e criação do cartão, acompanhamento na app — segue exatamente o caminho real da plataforma.",
        "A landing conduz à aplicação: cada secção termina num caminho concreto — abrir conta, testar a demo ou configurar o cartão — e o modo de demonstração é assumido em voz alta, não escondido.",
      ],
      design: [
        "A abertura — «O teu dinheiro. O teu cartão. O teu controlo.» — resume a proposta em três frases curtas, com o cartão como objeto gráfico central.",
        "O cartão é renderizado como artefacto físico — números, titular, validade e selo WALK PREMIUM — e repetido como sistema visual por toda a página.",
        "Arquitetura em tipografia técnica: moedas, formatos e ledger apresentados como estatísticas para dar peso à infraestrutura sem recorrer a jargão.",
        "Demonstração interativa da app embutida na própria landing — carteira multimoeda e análise de movimentos com valores claramente ilustrativos.",
      ],
      interaction: [
        "Controlo de cartão interativo: alternar entre formato físico, virtual e descartável, ajustar o limite mensal e testar o congelamento com reflexo instantâneo.",
        "App demo com abas de Carteira e Análise — trocar entre EUR, USD, GBP e MZN atualiza saldo e cartão.",
        "Segurança explicada com mecanismos verificáveis: sessões HttpOnly revogáveis, PIN validado no servidor, WebAuthn opcional e verificação de e-mail por código.",
        "FAQ e secção regulamentar que assumem o ambiente DEMO — saldos e movimentos ilustrativos, sem movimentação financeira real.",
      ],
      result: [
        "O resultado é uma plataforma financeira que se apresenta com honestidade — demonstração assumida, segurança descrita ao detalhe e um produto que se pode experimentar antes de se inscrever.",
      ],
    },
  },
];

export const getProject = (slug?: string) =>
  projects.find((p) => p.slug === slug);

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
