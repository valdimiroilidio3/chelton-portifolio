/**
 * Conteúdo inicial (seed). Deriva dos dados estáticos existentes para que
 * o site arranque exatamente como está hoje, e o CMS passe a controlá-lo.
 */
import heroMobile from "@/assets/hero-mobile.webp";
import { projects as seedProjects } from "@/data/projects";
import { site as seedSite } from "@/data/site";
import type { Content, CmsProject, SiteContent } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = (v: unknown): any => JSON.parse(JSON.stringify(v));

const site: SiteContent = {
  name: seedSite.name,
  role: seedSite.role,
  roleLong: seedSite.roleLong,
  nationality: seedSite.nationality,
  origin: seedSite.origin,
  base: seedSite.base,
  route: seedSite.route,
  coordinates: seedSite.coordinates,
  email: seedSite.email,
  whatsapp: "+351000000000",
  availability: seedSite.availability,
  availabilityOpen: true,
  logo: "",
  photo: "",
  favicon: "",
  copyright: `© 2026 ${seedSite.name}`,
  status: "online",

  nav: seedSite.nav.map((n) => ({
    id: n.id,
    label: n.label,
    target: n.id,
    visible: true,
  })),

  socials: seedSite.socials.map((s) => ({
    id: s.label.toLowerCase(),
    label: s.label,
    href: s.href,
    handle: s.handle,
    visible: true,
  })),

  hero: {
    headline: [...seedSite.hero.headline],
    sub: seedSite.hero.sub,
    scrollLabel: seedSite.hero.scrollLabel,
    image: heroMobile,
    imageVersion: 2,
    copyVersion: 3,
  },

  intro: { ...seedSite.intro },

  stats: [
    { value: "04", label: "Projetos" },
    { value: "03", label: "Anos" },
    { value: "02", label: "Países" },
  ],

  about: {
    headline: [...seedSite.about.headline],
    statement: seedSite.about.statement,
    note: seedSite.about.note,
    bio: seedSite.about.statement,
  },

  principles: clone(seedSite.principles),
  skills: {
    practice: [...seedSite.skills.practice],
    tools: [...seedSite.skills.tools],
  },
  process: clone(seedSite.process),
  marquee: {
    craft: [...seedSite.marquee.craft],
    cta: [...seedSite.marquee.cta],
  },
  contact: {
    headline: [...seedSite.contact.headline],
    text: seedSite.contact.text,
    cta: seedSite.contact.cta,
  },
  ui: clone(seedSite.ui),
};

const projects: CmsProject[] = seedProjects.map((p, i) => ({
  id: p.slug,
  slug: p.slug,
  index: p.index,
  title: p.title,
  category: p.category,
  client: "Projeto pessoal",
  year: p.year,
  url: p.url,
  repo: "",
  summary: p.summary,
  description: p.study.overview.join("\n\n"),
  layout: p.layout,
  objectPosition: p.objectPosition ?? "center 35%",
  tone: p.tone,
  featured: i < 3,
  order: i,
  status: "published",
  palette: clone(p.palette),
  ...(p.statement !== undefined ? { statement: p.statement } : {}),
  ...(p.highlights !== undefined ? { highlights: p.highlights.map((h) => ({ ...h })) } : {}),
  tech: [...p.meta.stack],
  services: p.meta.role.split(" · "),
  tags: p.category.split(" / ").map((t) => t.trim()),
  cover: { ...p.cover },
  gallery: p.gallery.map((g) => ({ ...g })),
  meta: { ...p.meta, stack: [...p.meta.stack] },
  study: clone(p.study),
  blocks: [],
}));

export const defaultContent: Content = {
  version: 1,
  site,
  projects,
  services: [
    {
      id: "uiux",
      name: "UI / UX Design",
      description:
        "Interfaces e experiências pensadas a partir do comportamento real das pessoas — da arquitetura ao último detalhe.",
      icon: "Layers",
      price: "desde 900 €",
      order: 0,
      visible: true,
    },
    {
      id: "web",
      name: "Web Design",
      description:
        "Sites editoriais e páginas de produto com direção de arte própria, tipografia forte e ritmo cinematográfico.",
      icon: "Monitor",
      price: "desde 1.200 €",
      order: 1,
      visible: true,
    },
    {
      id: "dev",
      name: "Creative Development",
      description:
        "Implementação em React/Next com motion design baseado em física — do Figma ao código, sem perder intenção.",
      icon: "Code",
      price: "desde 1.500 €",
      order: 2,
      visible: true,
    },
    {
      id: "systems",
      name: "Design Systems",
      description:
        "Bibliotecas de componentes, tokens e documentação para equipas manterem consistência à escala.",
      icon: "Grid",
      price: "sob consulta",
      order: 3,
      visible: true,
    },
  ],
  experience: [
    {
      id: "e1",
      year: "2026",
      role: "Founder / Designer",
      company: "ORBITA",
      description: "Estúdio digital independente focado em experiências web premium.",
      current: true,
    },
    {
      id: "e2",
      year: "2025",
      role: "UI/UX Designer",
      company: "Freelance",
      description: "Projetos de produto digital, e-commerce e identidade para clientes e marcas próprias.",
      current: false,
    },
  ],
  education: [
    { id: "ed1", year: "2024", title: "Design Digital", place: "Portugal" },
  ],
  seo: [
    {
      path: "/",
      title: "Chelton Mahoze — Designer UI/UX",
      description:
        "Designer UI/UX e digital moçambicano, em Portugal. Desenho experiências digitais com curiosidade, intenção e movimento.",
      keywords: "UI/UX, designer, Moçambique, Portugal, web design, motion",
      ogImage: "",
    },
  ],
  design: {
    bg: "#E3F0FC",
    bgVersion: 2,
    fg: "#111111",
    muted: "#777777",
    accent: "#1F3BFF",
    radius: 6,
    fontHeading: "Geist",
    fontBody: "Geist",
    animations: true,
    pageTransitions: true,
    cursorEffects: true,
    grain: true,
  },
  media: [],
  leads: [],
  events: [],
  auth: { passwordHash: "", updatedAt: 0 },
  activity: [],
};
