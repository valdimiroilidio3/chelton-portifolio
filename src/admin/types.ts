/**
 * Tipos do CMS. O `Content` é a única fonte de verdade do site:
 * o painel escreve, o site público lê.
 */

export type Status = "published" | "draft" | "archived";

export type LeadStage = "new" | "contacted" | "negotiating" | "won" | "archived";

/* ------------------------------------------------------------------ */
/* Blocos de case study                                                 */
/* ------------------------------------------------------------------ */
export type BlockType =
  | "heading"
  | "text"
  | "quote"
  | "image"
  | "gallery"
  | "video"
  | "metrics"
  | "compare"
  | "cta"
  | "spacer";

export interface Block {
  id: string;
  type: BlockType;
  /** heading / quote / cta label */
  title?: string;
  /** text body, quote author, cta url */
  text?: string;
  meta?: string;
  /** image / video src */
  src?: string;
  alt?: string;
  /** gallery */
  items?: { src: string; alt?: string }[];
  /** metrics */
  metrics?: { value: string; label: string }[];
  /** compare */
  before?: string;
  after?: string;
  /** layout hint */
  wide?: boolean;
}

/* ------------------------------------------------------------------ */
/* Projeto                                                              */
/* ------------------------------------------------------------------ */
export interface CmsImage {
  src: string;
  alt: string;
  w: number;
  h: number;
}

export type ProjectLayout = "full" | "right" | "left" | "center";

export interface CmsProject {
  id: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  client: string;
  year: string;
  url: string;
  repo: string;
  summary: string;
  description: string;
  layout: ProjectLayout;
  objectPosition: string;
  tone: "dark" | "light";
  featured: boolean;
  order: number;
  status: Status;
  palette: { name: string; hex: string }[];
  /** Case study — statement editorial grande (banda de impacto pós-cover). */
  statement?: string;
  /** Case study — destaques de produto da banda de impacto (valor + legenda). */
  highlights?: { value: string; label: string }[];
  tech: string[];
  services: string[];
  tags: string[];
  cover: CmsImage;
  gallery: CmsImage[];
  meta: { role: string; type: string; stack: string[] };
  study: {
    overview: string[];
    problem: string[];
    approach: string[];
    design: string[];
    interaction: string[];
    result: string[];
  };
  /** Case study por blocos — se tiver blocos, substitui o `study` acima */
  blocks: Block[];
}

/* ------------------------------------------------------------------ */
/* Serviços, experiência, educação                                      */
/* ------------------------------------------------------------------ */
export interface Service {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: string;
  order: number;
  visible: boolean;
}

export interface ExperienceItem {
  id: string;
  year: string;
  role: string;
  company: string;
  description: string;
  current: boolean;
}

export interface EducationItem {
  id: string;
  year: string;
  title: string;
  place: string;
}

/* ------------------------------------------------------------------ */
/* Leads / mensagens                                                    */
/* ------------------------------------------------------------------ */
export interface Lead {
  id: string;
  createdAt: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  stage: LeadStage;
  read: boolean;
  notes: { id: string; at: number; text: string }[];
  source: string;
}

/* ------------------------------------------------------------------ */
/* Media                                                                */
/* ------------------------------------------------------------------ */
export interface MediaItem {
  id: string;
  name: string;
  type: string;
  size: number;
  w: number;
  h: number;
  createdAt: number;
  /** data URL (imagens optimizadas) guardado em IndexedDB */
  key: string;
}

/* ------------------------------------------------------------------ */
/* Analytics                                                            */
/* ------------------------------------------------------------------ */
export type EventName =
  | "pageview"
  | "cta_click"
  | "project_view"
  | "lead_created"
  | "link_click";

export interface AnalyticsEvent {
  id: string;
  at: number;
  name: EventName;
  path: string;
  label?: string;
  device: "desktop" | "mobile";
  region: string;
  referrer: string;
}

/* ------------------------------------------------------------------ */
/* Conteúdo do site                                                     */
/* ------------------------------------------------------------------ */
export interface NavItem {
  id: string;
  label: string;
  target: string;
  visible: boolean;
}

export interface SocialItem {
  id: string;
  label: string;
  href: string;
  handle: string;
  visible: boolean;
}

export interface SeoPage {
  path: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
}

export interface DesignTokens {
  bg: string;
  /** Versão do fundo por omissão (v2 = azul-céu, harmonizado com o hero) */
  bgVersion?: number;
  fg: string;
  muted: string;
  accent: string;
  radius: number;
  fontHeading: string;
  fontBody: string;
  animations: boolean;
  pageTransitions: boolean;
  cursorEffects: boolean;
  grain: boolean;
}

export interface SiteContent {
  name: string;
  role: string;
  roleLong: string;
  nationality: string;
  origin: string;
  base: string;
  route: string;
  coordinates: string;
  email: string;
  whatsapp: string;
  availability: string;
  availabilityOpen: boolean;
  logo: string;
  photo: string;
  favicon: string;
  copyright: string;
  status: "online" | "maintenance";

  nav: NavItem[];
  socials: SocialItem[];

  hero: {
    headline: string[];
    sub: string;
    /** Versão da redacção do hero (v3 actual) — ver `migrateContent` */
    copyVersion?: number;
    scrollLabel: string;
    image: string;
    /** v2 da imagem do hero (wallpaper mobile) — ver `migrateContent` */
    imageVersion?: number;
  };

  intro: { statement: string; workLabel: string; workTitle: string };

  stats: { value: string; label: string }[];

  about: { headline: string[]; statement: string; note: string; bio: string };

  principles: { index: string; title: string; text: string; detail: string }[];

  skills: { practice: string[]; tools: string[] };

  process: {
    label: string;
    title: string;
    steps: { index: string; title: string; text: string; tags: string[] }[];
  };

  marquee: { craft: string[]; cta: string[] };

  contact: { headline: string[]; text: string; cta: string };

  ui: Record<string, string> & {
    studyLabels: Record<string, string>;
  };
}

export interface Content {
  version: number;
  site: SiteContent;
  projects: CmsProject[];
  services: Service[];
  experience: ExperienceItem[];
  education: EducationItem[];
  seo: SeoPage[];
  design: DesignTokens;
  media: MediaItem[];
  leads: Lead[];
  events: AnalyticsEvent[];
  auth: { passwordHash: string; updatedAt: number };
  activity: { id: string; at: number; text: string }[];
}
