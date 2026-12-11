/**
 * Conteúdo central do site. Editar textos, links e listas aqui.
 */
export const site = {
  name: "Chelton Mahoze",
  firstName: "Chelton",
  role: "UI/UX Designer",
  roleLong: "UI/UX Designer · Digital Designer",
  nationality: "Moçambicano",
  origin: "Moçambique",
  base: "Coimbra, Portugal",
  route: "Moçambique → Portugal",
  coordinates: "25.96° S 32.57° E  →  40.21° N 8.42° W",
  email: "cheltonmahoze7@gmail.com",
  availability: "Disponível para colaborações selecionadas",

  nav: [
    { label: "Trabalho", id: "work" },
    { label: "Sobre", id: "about" },
    { label: "Contacto", id: "contact" },
  ],

  socials: [
    { label: "Instagram", href: "https://instagram.com/chelton__m", handle: "@chelton__m" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/chelton-mahoze", handle: "in/chelton-mahoze" },
    { label: "GitHub", href: "https://github.com/cheltonmahoze", handle: "@cheltonmahoze" },
  ],

  hero: {
    headline: ["Chelton Mahoze", "UI/UX DESIGNER"],
    sub: "Interfaces, identidades e experiências digitais.",
    meta: "Coimbra, Portugal · Disponível para colaborações",
    scrollLabel: "Scroll",
  },

  intro: {
    statement:
      "Desenho interfaces, identidades e experiências digitais para ideias que merecem ser vistas de outra forma.",
    workLabel: "Trabalho selecionado",
    workTitle: "Algumas coisas que tenho construído.",
  },

  about: {
    headline: ["Curioso por natureza.", "Intencional por design."],
    statement:
      "Criativo desde a infância, sempre fui curioso sobre a aparência, o funcionamento e a sensação das coisas. Essa curiosidade molda hoje a minha prática em UI/UX e design digital, onde exploro sistemas, interfaces e experiências pensadas com intenção.",
    note:
      "Trabalho a partir de Coimbra, Portugal, com raízes em Moçambique — e essa dupla perspetiva atravessa tudo o que desenho.",
  },

  principles: [
    {
      index: "01",
      title: "Curiosidade",
      text: "Explorar antes de simplificar.",
      detail:
        "Cada projeto começa por olhar mais tempo do que o necessário — para referências, para comportamento, para os pequenos detalhes que ninguém repara mas todos sentem.",
    },
    {
      index: "02",
      title: "Clareza",
      text: "Reduzir o ruído, preservar o essencial.",
      detail:
        "A hierarquia, o ritmo e o espaço em branco fazem a maior parte do trabalho. Se um elemento não merece o seu lugar, sai.",
    },
    {
      index: "03",
      title: "Movimento",
      text: "Usar o movimento para comunicar, orientar e dar vida.",
      detail:
        "O movimento é comportamento, não decoração. Springs, continuidade e resposta fazem uma interface parecer um objeto físico.",
    },
  ],

  skills: {
    practice: [
      "UI/UX Design",
      "Interaction Design",
      "Web Design",
      "Design Systems",
      "Creative Development",
      "Prototipagem",
      "Direção de Arte",
    ],
    tools: [
      "Figma",
      "React",
      "Next.js",
      "TypeScript",
      "Framer Motion",
      "GSAP",
      "HTML",
      "CSS",
    ],
  },

  marquee: {
    craft: ["UI / UX Design", "Interaction Design", "Web Design", "Design Systems", "Motion", "Direção de Arte"],
    cta: ["Vamos construir algo memorável", "Diz olá", "Disponível para projetos"],
  },

  process: {
    label: "Processo",
    title: "Como trabalho.",
    steps: [
      {
        index: "01",
        title: "Descobrir",
        text: "Tudo começa com perguntas. Percebo o contexto, o público e o problema real antes de abrir o Figma — porque um bom design começa muito antes do primeiro ecrã.",
        tags: ["Pesquisa", "Referências", "Estratégia"],
      },
      {
        index: "02",
        title: "Definir",
        text: "Transformo a descoberta em direção: estrutura, hierarquia e um conceito claro para a experiência. Aqui decide-se o que fica de fora — e isso é metade do trabalho.",
        tags: ["Arquitetura", "Wireframes", "Conceito"],
      },
      {
        index: "03",
        title: "Desenhar",
        text: "Interfaces, sistemas e protótipos de alta fidelidade. Cada ecrã é tratado como uma peça editorial: tipografia, ritmo, espaço e detalhe até ao último pixel.",
        tags: ["UI Design", "Design Systems", "Protótipos"],
      },
      {
        index: "04",
        title: "Entregar",
        text: "Do design ao código: acompanho a implementação e afino o movimento até tudo parecer inevitável. O projeto só termina quando a experiência parece viva.",
        tags: ["Desenvolvimento", "Motion", "Detalhe"],
      },
    ],
  },

  contact: {
    headline: ["Tens algo que", "vale a pena construir?"],
    text: "Disponível para colaborações selecionadas, produtos digitais e projetos experimentais.",
    cta: "Começar uma conversa",
  },

  ui: {
    intro: "(Intro)",
    viewProject: "Ver projeto",
    allWork: "Todo o trabalho",
    exploreWork: "Explorar projetos",
    scroll: "Scroll",
    menu: "Menu",
    location: "Localização",
    elsewhere: "Noutros sítios",
    nextProject: "Próximo projeto",
    liveProject: "Projeto ao vivo",
    visitLive: "Visitar projeto ao vivo",
    openLive: "Abrir o site ao vivo",
    backToWork: "Voltar a todo o trabalho",
    role: "Função",
    type: "Tipo",
    year: "Ano",
    stack: "Stack",
    capabilities: "(Capacidades)",
    whatIDo: "O que faço",
    practice: "Prática",
    tools: "Ferramentas",
    principlesLabel: "(Princípios)",
    philosophy: "Filosofia de design",
    email: "Email",
    skip: "Saltar para o conteúdo",
    studyLabels: {
      overview: "Visão geral",
      problem: "Problema",
      approach: "Abordagem",
      design: "Design",
      interaction: "Interação",
      result: "Resultado final",
    },
  },
} as const;

export const mailto = (subject = "Vamos construir algo") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
