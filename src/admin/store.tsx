import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultContent } from "./defaults";
import { loadJson, saveJson, sha256, uid } from "./storage";
import type {
  AnalyticsEvent,
  CmsProject,
  Content,
  EventName,
  Lead,
  MediaItem,
  SiteContent,
} from "./types";

const KEY = "chelton-cms-v1";
const SESSION_KEY = "chelton-cms-session";

/* ------------------------------------------------------------------ */
/* Merge defensivo: conteúdo guardado pode ser de uma versão anterior    */
/* ------------------------------------------------------------------ */
function merge(base: Content, saved: Partial<Content> | null): Content {
  if (!saved) return base;
  return {
    ...base,
    ...saved,
    site: { ...base.site, ...(saved.site ?? {}) },
    design: { ...base.design, ...(saved.design ?? {}) },
    auth: { ...base.auth, ...(saved.auth ?? {}) },
    projects: saved.projects?.length ? saved.projects : base.projects,
    services: saved.services ?? base.services,
    experience: saved.experience ?? base.experience,
    education: saved.education ?? base.education,
    seo: saved.seo ?? base.seo,
    media: saved.media ?? base.media,
    leads: saved.leads ?? base.leads,
    events: saved.events ?? base.events,
    activity: saved.activity ?? base.activity,
  };
}

interface Api {
  content: Content;
  /** Substitui parte do conteúdo e persiste */
  update: (patch: Partial<Content>, activity?: string) => void;
  patchSite: (patch: Partial<SiteContent>, activity?: string) => void;
  saveProject: (project: CmsProject) => void;
  deleteProject: (id: string) => void;
  addLead: (lead: Omit<Lead, "id" | "createdAt" | "stage" | "read" | "notes">) => void;
  addMedia: (item: MediaItem) => void;
  removeMedia: (id: string) => void;
  track: (name: EventName, label?: string, path?: string) => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (raw: string) => boolean;
  /* auth */
  authed: boolean;
  hasPassword: boolean;
  login: (pw: string) => Promise<boolean>;
  setPassword: (pw: string) => Promise<void>;
  logout: () => void;
  /** contador de gravações — usado para feedback de "guardado" */
  savedAt: number;
}

const Ctx = createContext<Api | null>(null);

/**
 * Migração de tokens — v2 mudou o fundo por omissão (creme quente →
 * azul-céu) para harmonizar a página com o hero celeste. Só substitui
 * quem nunca alterou o fundo (continua com o valor v1 por omissão);
 * quem escolheu outro tema manualmente mantém a escolha.
 */
function migrateDesign(c: Content): Content {
  if ((c.design.bgVersion ?? 1) >= 2) return c;
  const bg =
    c.design.bg.toUpperCase() === "#F5F5F2"
      ? defaultContent.design.bg
      : c.design.bg;
  return { ...c, design: { ...c.design, bg, bgVersion: 2 } };
}

/* ── v2 da redacção do hero ─────────────────────────────────────────
 * A primeira dobra foi redesenhada (headline/sub/meta novos).
 * Substitui APENAS se o conteúdo guardado ainda for exactamente o
 * original v1 — quem editou o texto guarda o que escreveu.
 * `copyVersion` marca o conteúdo já visto por esta migração.
 */
const HERO_COPY_V1 = {
  headline: ["UI/UX", "Designer"],
  sub: "Desenho experiências digitais com curiosidade, intenção e movimento.",
};

const HERO_COPY_V2 = {
  headline: ["Movimento", "com intenção."],
  sub: "Interfaces, identidades e experiências digitais.",
};

/* ── Migrações da lista de projetos ─────────────────────────────────
 * 1) o projeto `walk` era narrativa de fintech; a marca real é a
 *    W4LK — Walk Your Style (moda urbana moçambicana, ver
 *    walkfashion.runable.site). Substitui apenas enquanto o conteúdo
 *    guardado ainda for o default antigo de fintech; textos já
 *    corrigidos pelo autor são preservados.
 * 2) anexa o projeto WALK Fintech (05, walkfintech.vercel.app) a quem
 *    tem conteúdo guardado anterior — `version` marca a semente feita,
 *    para que quem eliminar o projeto no admin não o veja reanexado. */
function migrateProjects(c: Content): Content {
  let out = c;

  const i = out.projects.findIndex((p) => p.slug === "walk");
  if (i >= 0) {
    const p = out.projects[i];
    const fintech = (s?: string) => !!s && /fintech|financeir|fronteiras/i.test(s);
    const stale =
      p.title === "WALK" ||
      fintech(p.category) ||
      fintech(p.summary) ||
      fintech(p.description);
    if (stale) {
      const fresh = defaultContent.projects.find((q) => q.slug === "walk");
      if (fresh) out = { ...out, projects: out.projects.map((q, idx) => (idx === i ? fresh : q)) };
    }
  }

  if ((out.version ?? 1) < 2) {
    if (out.projects.some((p) => p.slug === "walkfintech")) {
      out = { ...out, version: 2 };
    } else {
      const fresh = defaultContent.projects.find((q) => q.slug === "walkfintech");
      if (fresh) out = { ...out, projects: [...out.projects, fresh], version: 2 };
    }
  }

  /* backfill de campos novos no walkfintech já anexado: preenche
     statement/highlights em falta e troca a galeria antiga (3× fullpage
     da landing) pelas páginas interiores reais do produto.
     {…fresh, …saved} mantém as edições do autor e só acrescenta o que
     falta; a detecção de `fullpage` torna-o idempotente — sem migração
     no browser (defaults já completos) é no-op. */
  const wfi = out.projects.findIndex((p) => p.slug === "walkfintech");
  if (wfi >= 0) {
    const savedW = out.projects[wfi];
    const staleGallery = savedW.gallery?.some((g) => g.src.includes("/fullpage/")) ?? false;
    if (!savedW.statement || !savedW.highlights || staleGallery) {
      const freshW = defaultContent.projects.find((q) => q.slug === "walkfintech");
      if (freshW) {
        out = {
          ...out,
          projects: out.projects.map((q, i) =>
            i === wfi
              ? { ...freshW, ...q, ...(staleGallery ? { gallery: freshW.gallery } : {}) }
              : q,
          ),
        };
      }
    }
  }

  /* scrub de URLs do thum.io — o serviço externo de captura saiu do
     fluxo: qualquer capa/galeria guardada ainda apontando para ele é
     reposta pelas imagens atuais do projeto (a galeria troca em bloco;
     conjuntos mistos antigo/novo não se mantêm). Idempotente: sem URLs
     antigas é no-op. */
  const isThum = (s?: string) => !!s && s.includes("image.thum.io");
  if (out.projects.some((p) => isThum(p.cover?.src) || p.gallery?.some((g) => isThum(g.src)))) {
    out = {
      ...out,
      projects: out.projects.map((p) => {
        if (!isThum(p.cover?.src) && !p.gallery?.some((g) => isThum(g.src))) return p;
        const fresh = defaultContent.projects.find((q) => q.slug === p.slug);
        if (!fresh) return p;
        return {
          ...p,
          ...(isThum(p.cover?.src) ? { cover: fresh.cover } : {}),
          ...(p.gallery?.some((g) => isThum(g.src)) ? { gallery: fresh.gallery } : {}),
        };
      }),
    };
  }

  /* scrub de imagens remotas: capas/galerias apontavam para URLs de
     origem dos sites (blobs, /media, /_next/image, icon-512) — o registo
     passou a 100% ficheiros locais, por isso leva as imagens frescas.
     Só os hosts conhecidos dos sites dos projetos são tocados (URLs de
     terceiros — ex.: uploads do autor — ficam intactos). Idempotente. */
  const OLD_REMOTE =
    /^https:\/\/(hebbkx1anhila5yf\.public\.blob\.vercel-storage\.com|u6iolqisloymwmwg\.public\.blob\.vercel-storage\.com|sidmissa-beauty\.vercel\.app\/_next\/image|v0-lumera-solar\.vercel\.app\/media|v0-orbita-site\.vercel\.app|walkfashion\.runable\.site\/images|walkfintech\.vercel\.app\/icon-512)/;
  const isOldRemote = (s?: string) => !!s && OLD_REMOTE.test(s);
  const galleryIsOld = (p: Content["projects"][number]) =>
    p.gallery.some((g) => isOldRemote(g.src)) ||
    (p.gallery.length === 0 && isOldRemote(p.cover?.src));
  const needsScrub = (p: Content["projects"][number]) =>
    isOldRemote(p.cover?.src) || galleryIsOld(p);
  if (out.projects.some(needsScrub)) {
    out = {
      ...out,
      projects: out.projects.map((p) => {
        if (!needsScrub(p)) return p;
        const fresh = defaultContent.projects.find((q) => q.slug === p.slug);
        if (!fresh) return p;
        return {
          ...p,
          ...(isOldRemote(p.cover?.src) ? { cover: fresh.cover } : {}),
          ...(galleryIsOld(p) ? { gallery: fresh.gallery } : {}),
        };
      }),
    };
  }

  return out;
}

function migrateContent(c: Content): Content {
  let site = c.site;

  /* ── v2 da redacção ── texto v1 → v2, apenas se ainda for exactamente
      o original; edições do autor são preservadas. */
  if ((site.hero.copyVersion ?? 1) < 2) {
    const h = site.hero;
    const untouched =
      JSON.stringify(h.headline) === JSON.stringify(HERO_COPY_V1.headline) &&
      h.sub === HERO_COPY_V1.sub;
    site = {
      ...site,
      hero: {
        ...h,
        ...(untouched
          ? {
              headline: [...HERO_COPY_V2.headline],
              sub: HERO_COPY_V2.sub,
            }
          : null),
        copyVersion: 2,
      },
    };
  }

  /* ── v3 da redacção ── o nome e a função passam a ocupar o lugar do
      título gigante (o ícone junto ao nome desapareceu). Substitui apenas
      títulos ainda por omissão (default v1 ou v2); títulos editados pelo
      autor são preservados. */
  if ((site.hero.copyVersion ?? 1) < 3) {
    const h = site.hero;
    const defaultTitle =
      JSON.stringify(h.headline) === JSON.stringify(HERO_COPY_V1.headline) ||
      JSON.stringify(h.headline) === JSON.stringify(HERO_COPY_V2.headline);
    site = {
      ...site,
      hero: {
        ...h,
        ...(defaultTitle
          ? { headline: [...defaultContent.site.hero.headline] }
          : null),
        copyVersion: 3,
      },
    };
  }

  /* ── v2 da imagem ── wallpaper mobile novo por omissão. Substitui
      apenas o default antigo (URL de dev ou hash de build do `hero.jpg`);
      imagens escolhidas no admin são preservadas. */
  const hero = site.hero;
  if ((hero.imageVersion ?? 1) < 2) {
    const oldDefault =
      !hero.image ||
      hero.image === "/src/assets/hero.jpg" ||
      /^\/assets\/hero-[\w-]+\.jpg$/.test(hero.image);
    site = {
      ...site,
      hero: {
        ...hero,
        image: oldDefault ? defaultContent.site.hero.image : hero.image,
        imageVersion: 2,
      },
    };
  }

  const next = site === c.site ? c : { ...c, site };
  return migrateProjects(next);
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(() =>
    migrateContent(
      migrateDesign(merge(defaultContent, loadJson<Partial<Content>>(KEY))),
    ),
  );
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === "1",
  );
  const [savedAt, setSavedAt] = useState(0);
  const timer = useRef<number | null>(null);

  /* Persistência com debounce — escrever a cada tecla seria desperdício */
  const persist = useCallback((next: Content) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      saveJson(KEY, next);
      setSavedAt(Date.now());
    }, 400);
  }, []);

  const apply = useCallback(
    (producer: (c: Content) => Content, activity?: string) => {
      setContent((prev) => {
        let next = producer(prev);
        if (activity) {
          next = {
            ...next,
            activity: [{ id: uid(), at: Date.now(), text: activity }, ...next.activity].slice(0, 40),
          };
        }
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const update = useCallback(
    (patch: Partial<Content>, activity?: string) =>
      apply((c) => ({ ...c, ...patch }), activity),
    [apply],
  );

  const patchSite = useCallback(
    (patch: Partial<SiteContent>, activity?: string) =>
      apply((c) => ({ ...c, site: { ...c.site, ...patch } }), activity),
    [apply],
  );

  const saveProject = useCallback(
    (project: CmsProject) =>
      apply((c) => {
        const exists = c.projects.some((p) => p.id === project.id);
        return {
          ...c,
          projects: exists
            ? c.projects.map((p) => (p.id === project.id ? project : p))
            : [...c.projects, project],
        };
      }, `Projeto "${project.title}" guardado`),
    [apply],
  );

  const deleteProject = useCallback(
    (id: string) =>
      apply(
        (c) => ({ ...c, projects: c.projects.filter((p) => p.id !== id) }),
        "Projeto eliminado",
      ),
    [apply],
  );

  const addLead = useCallback<Api["addLead"]>(
    (lead) =>
      apply(
        (c) => ({
          ...c,
          leads: [
            {
              ...lead,
              id: uid(),
              createdAt: Date.now(),
              stage: "new",
              read: false,
              notes: [],
            },
            ...c.leads,
          ],
        }),
        `Novo lead de ${lead.name}`,
      ),
    [apply],
  );

  const addMedia = useCallback(
    (item: MediaItem) => apply((c) => ({ ...c, media: [item, ...c.media] })),
    [apply],
  );

  const removeMedia = useCallback(
    (id: string) => apply((c) => ({ ...c, media: c.media.filter((m) => m.id !== id) })),
    [apply],
  );

  /* Analytics — anónimo, local, sem cookies nem pedidos de rede */
  const track = useCallback(
    (name: EventName, label?: string, path?: string) => {
      const ev: AnalyticsEvent = {
        id: uid(),
        at: Date.now(),
        name,
        path: path ?? window.location.pathname + window.location.hash,
        label,
        device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
        region: Intl.DateTimeFormat().resolvedOptions().timeZone || "—",
        referrer: document.referrer ? new URL(document.referrer).hostname : "direto",
      };
      apply((c) => ({ ...c, events: [ev, ...c.events].slice(0, 600) }));
    },
    [apply],
  );

  const resetAll = useCallback(() => {
    localStorage.removeItem(KEY);
    setContent(defaultContent);
    setSavedAt(Date.now());
  }, []);

  const exportJson = useCallback(() => JSON.stringify(content, null, 2), [content]);

  const importJson = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as Partial<Content>;
        const next = migrateContent(merge(defaultContent, parsed));
        setContent(next);
        saveJson(KEY, next);
        setSavedAt(Date.now());
        return true;
      } catch {
        return false;
      }
    },
    [],
  );

  /* Auth */
  const login = useCallback(
    async (pw: string) => {
      const hash = await sha256(pw);
      if (!content.auth.passwordHash) return false;
      if (hash === content.auth.passwordHash) {
        sessionStorage.setItem(SESSION_KEY, "1");
        setAuthed(true);
        return true;
      }
      return false;
    },
    [content.auth.passwordHash],
  );

  const setPassword = useCallback(
    async (pw: string) => {
      const hash = await sha256(pw);
      apply(
        (c) => ({ ...c, auth: { passwordHash: hash, updatedAt: Date.now() } }),
        "Palavra-passe atualizada",
      );
      sessionStorage.setItem(SESSION_KEY, "1");
      setAuthed(true);
    },
    [apply],
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  }, []);

  /* Tokens de design aplicados ao documento */
  const d = content.design;
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-bg", d.bg);
    root.style.setProperty("--color-fg", d.fg);
    root.style.setProperty("--color-muted", d.muted);
    root.style.setProperty("--color-accent", d.accent);
    root.style.setProperty("--cms-radius", `${d.radius}px`);
    root.classList.toggle("no-motion", !d.animations);
    root.classList.toggle("no-grain", !d.grain);
  }, [d.bg, d.fg, d.muted, d.accent, d.radius, d.animations, d.grain]);

  const value = useMemo<Api>(
    () => ({
      content,
      update,
      patchSite,
      saveProject,
      deleteProject,
      addLead,
      addMedia,
      removeMedia,
      track,
      resetAll,
      exportJson,
      importJson,
      authed,
      hasPassword: !!content.auth.passwordHash,
      login,
      setPassword,
      logout,
      savedAt,
    }),
    [
      content, update, patchSite, saveProject, deleteProject, addLead, addMedia,
      removeMedia, track, resetAll, exportJson, importJson, authed, login,
      setPassword, logout, savedAt,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCms() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCms deve ser usado dentro de ContentProvider");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Hooks de leitura para o site público                                 */
/* ------------------------------------------------------------------ */
export const useSite = () => useCms().content.site;
export const useDesign = () => useCms().content.design;
export const useServices = () =>
  useCms()
    .content.services.filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

/** Projetos publicados, pela ordem definida no painel */
export function useProjects() {
  const { content } = useCms();
  return useMemo(
    () =>
      content.projects
        .filter((p) => p.status === "published")
        .sort((a, b) => a.order - b.order),
    [content.projects],
  );
}

export function useProject(slug?: string) {
  const list = useProjects();
  return list.find((p) => p.slug === slug);
}

export function useNextProject(slug: string) {
  const list = useProjects();
  const i = list.findIndex((p) => p.slug === slug);
  return list[(i + 1) % Math.max(1, list.length)];
}

/** mailto construído a partir do email configurado */
export function useMailto(subject = "Vamos construir algo") {
  const site = useSite();
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}
