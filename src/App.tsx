import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Suspense, lazy, useEffect, useLayoutEffect, type ReactNode } from "react";
import {
  BrowserRouter,
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { ADMIN_BASE_PATH, isAdminPath } from "@/admin/routes";
import { ContentProvider, useCms } from "@/admin/store";
import { BackToTop } from "@/components/BackToTop";
import { Cursor } from "@/components/Cursor";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SmoothScroll } from "@/components/SmoothScroll";
import { AppProvider, useApp } from "@/lib/app-context";
import { easeExpo } from "@/lib/motion";
import { CaseStudy } from "@/pages/CaseStudy";
import { Home } from "@/pages/Home";

/** O painel só é carregado quando alguém navega para /adminchelton. */
const AdminApp = lazy(() => import("@/admin/AdminApp"));

const Router =
  typeof window !== "undefined" && /^https?:$/.test(window.location.protocol)
    ? BrowserRouter
    : HashRouter;

/* ------------------------------------------------------------------ */
/* Sincroniza <head> e analytics com o conteúdo do CMS                  */
/* ------------------------------------------------------------------ */
function HeadSync() {
  const { content, track } = useCms();
  const location = useLocation();
  const seo = content.seo[0];

  useEffect(() => {
    document.title = seo.title || content.site.name;
    const set = (name: string, value: string, attr: "name" | "property" = "name") => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = value;
    };
    set("description", seo.description);
    set("keywords", seo.keywords);
    set("og:title", seo.title, "property");
    set("og:description", seo.description, "property");
    if (seo.ogImage) set("og:image", seo.ogImage, "property");
    if (content.site.logo || content.site.favicon) {
      // O <head> declara ICO (legado) + SVG (moderno). O CMS substitui apenas o SVG.
      let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }
      icon.href = content.site.favicon || content.site.logo || "";
    }
  }, [seo, content.site.name, content.site.logo, content.site.favicon]);

  /* Uma visualização por navegação, exceto no painel */
  useEffect(() => {
    if (isAdminPath(location.pathname)) return;
    track("pageview", undefined, location.pathname);
    if (location.pathname.startsWith("/work/")) {
      track("project_view", location.pathname.replace("/work/", ""));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return null;
}

/* ------------------------------------------------------------------ */
function Page({ children }: { children: ReactNode }) {
  const { scrollTo } = useApp();
  const { content } = useCms();
  useLayoutEffect(() => {
    scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [scrollTo]);

  if (!content.design.pageTransitions) return <div>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.5, ease: easeExpo }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
function Maintenance() {
  const { content } = useCms();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="eyebrow text-muted">{content.site.name}</span>
      <h1 className="display-md text-[clamp(32px,6vw,72px)]">Voltamos já.</h1>
      <p className="body-lg max-w-[40ch] text-muted">
        O portfólio está a receber uma atualização. Entretanto, podes falar comigo em{" "}
        <a href={`mailto:${content.site.email}`} className="u-line text-fg">
          {content.site.email}
        </a>
        .
      </p>
    </main>
  );
}

/* ------------------------------------------------------------------ */
function PublicSite() {
  const { content } = useCms();
  const location = useLocation();

  if (content.site.status === "maintenance") return <Maintenance />;

  return (
    <>
      <SmoothScroll />
      <Preloader />
      <ScrollProgress />
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <Page>
                <Home />
              </Page>
            }
          />
          <Route
            path="/work/:slug"
            element={
              <Page>
                <CaseStudy />
              </Page>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      {content.design.cursorEffects && <Cursor />}
      <BackToTop />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Shell() {
  const { content } = useCms();
  const location = useLocation();
  const isAdmin = isAdminPath(location.pathname);

  useEffect(() => {
    if (!isAdmin) return;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow, noarchive";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [isAdmin]);

  return (
    <MotionConfig reducedMotion={content.design.animations ? "user" : "always"}>
      <HeadSync />
      {isAdmin ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-zinc-950">
              <span className="text-[13px] uppercase tracking-[0.2em] text-zinc-500">
                A carregar painel…
              </span>
            </div>
          }
        >
          <Routes>
            <Route path={`${ADMIN_BASE_PATH}/*`} element={<AdminApp />} />
          </Routes>
        </Suspense>
      ) : (
        <>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
          >
            {content.site.ui.skip}
          </a>
          <PublicSite />
        </>
      )}
    </MotionConfig>
  );
}

export default function App() {
  return (
    <Router>
      <ContentProvider>
        <AppProvider>
          <Shell />
        </AppProvider>
      </ContentProvider>
    </Router>
  );
}
