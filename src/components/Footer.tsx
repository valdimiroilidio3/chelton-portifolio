import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSite } from "@/admin/store";
import { useApp } from "@/lib/app-context";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { easeExpo, viewportOnce } from "@/lib/motion";
import { LiveClock } from "./LiveClock";

/** Giant name that rises from below the fold as the footer arrives. */
function GiantName() {
  const site = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["38%", reduce ? "38%" : "0%"]);
  const letters = site.name.toUpperCase().split("");

  return (
    <div ref={ref} aria-hidden className="mt-16 overflow-hidden md:mt-24">
      <motion.div
        style={{ y }}
        className="display flex select-none justify-between text-[clamp(38px,9.6vw,168px)] leading-[0.85] tracking-[-0.06em] will-change-transform"
      >
        {letters.map((ch, i) =>
          ch === " " ? (
            <span key={i} className="w-[0.25em]" />
          ) : (
            <motion.span
              key={i}
              className="text-outline text-outline-fill inline-block"
              initial={{ y: "40%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: easeExpo, delay: i * 0.03 }}
            >
              {ch}
            </motion.span>
          ),
        )}
      </motion.div>
    </div>
  );
}

export function Footer() {
  const site = useSite();
  const { scrollTo } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  const goTo = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    if (isHome) scrollTo(`#${id}`, { offset: -8 });
    else navigate("/", { state: { scrollTo: id } });
  };

  return (
    <footer className="gutter pb-6 pt-14 md:pt-20">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-y-10 md:grid-cols-12">
        <div className="col-span-2 md:col-span-5">
          <Link to="/" className="inline-block" data-cursor="link">
            <span className="block text-[15px] font-medium tracking-[-0.02em]">{site.name}</span>
            <span className="block text-[15px] text-muted">{site.role}</span>
          </Link>
        </div>

        <div className="md:col-span-3">
          <span className="eyebrow block text-muted">{site.ui.location}</span>
          <span className="mt-3 block text-[15px]">{site.route}</span>
          <LiveClock className="eyebrow mt-2 block text-muted" />
        </div>

        <nav aria-label="Rodapé" className="md:col-span-2">
          <span className="eyebrow block text-muted">{site.ui.menu}</span>
          <ul className="mt-3 flex flex-col gap-1">
            {site.nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  onClick={goTo(item.id)}
                  className="u-line inline-block py-1 text-[15px]"
                  data-cursor="link"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-2">
          <span className="eyebrow block text-muted">{site.ui.elsewhere}</span>
          <ul className="mt-3 flex flex-col gap-1">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="u-line inline-block py-1 text-[15px]"
                  data-cursor="link"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px]">
        <GiantName />
        <div className="mt-6 flex flex-col gap-2 border-t hairline pt-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="eyebrow">© 2026 {site.name}</span>
          <span className="eyebrow hidden md:inline">{site.coordinates}</span>
        </div>
      </div>
    </footer>
  );
}
