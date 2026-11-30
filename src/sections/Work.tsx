import { ArrowRight } from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ProjectVisual } from "@/components/ProjectVisual";
import { Reveal } from "@/components/Reveal";
import { Chars } from "@/components/SplitText";
import { SectionLabel } from "@/components/ui";
import { WorkIndex } from "@/components/WorkIndex";
import { useProjects, useSite } from "@/admin/store";
import type { CmsProject as Project } from "@/admin/types";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { springs } from "@/lib/motion";
import { useScrollSkew } from "@/lib/scroll-fx";
import { cn } from "@/utils/cn";

const MotionLink = motion.create(Link);

/* ------------------------------------------------------------------ */
/* Metadata block, reused across layouts                                */
/* ------------------------------------------------------------------ */
function Meta({
  project,
  hovered,
  align = "left",
  titleSize = "text-big",
  className,
}: {
  project: Project;
  hovered: boolean;
  align?: "left" | "center";
  titleSize?: string;
  className?: string;
}) {
  const site = useSite();
  const to = `/work/${project.slug}`;
  const center = align === "center";
  return (
    <div className={cn("flex flex-col", center && "items-center text-center", className)}>
      <Reveal>
        <span className="eyebrow text-muted">
          {project.index} — {project.category}
        </span>
      </Reveal>
      <Reveal delay={0.05} className="mt-4 md:mt-5">
        <MotionLink
          to={to}
          data-cursor="view"
          className={cn("display-md block uppercase", titleSize)}
          animate={{ x: hovered && !center ? 10 : 0 }}
          transition={springs.soft}
        >
          {project.title}
        </MotionLink>
      </Reveal>
      <Reveal delay={0.1} className={cn("mt-5 md:mt-7", center && "flex flex-col items-center")}>
        <p className={cn("max-w-[42ch] text-[15px] leading-relaxed text-muted md:text-[16px]")}>
          {project.summary}
        </p>
        <div
          className={cn(
            "mt-6 flex items-center gap-6",
            center && "justify-center",
          )}
        >
          <Link
            to={to}
            data-cursor="link"
            className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium tracking-[-0.01em]"
          >
            <span className={cn("u-line", hovered && "u-line-active")}>
              {site.ui.viewProject}
            </span>
            <motion.span animate={{ x: hovered ? 4 : 0 }} transition={springs.snappy}>
              <ArrowRight size={16} strokeWidth={1.75} />
            </motion.span>
          </Link>
          <span className="eyebrow text-muted">{project.year}</span>
        </div>
      </Reveal>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One project — four editorial compositions                            */
/* ------------------------------------------------------------------ */
function WorkItem({ project, onEnter }: { project: Project; onEnter: (i: number) => void }) {
  const [hovered, setHovered] = useState(false);
  const isMobile = useIsMobile();
  const to = `/work/${project.slug}`;
  const mobileRatio = "16 / 10";
  const itemRef = useRef<HTMLDivElement>(null);
  const inView = useInView(itemRef, { margin: "-45% 0px -45% 0px" });
  const skewY = useScrollSkew(2.6);
  useEffect(() => {
    if (inView) onEnter(Number(project.index) - 1);
  }, [inView, onEnter, project.index]);

  const bind = {
    onHoverStart: () => setHovered(true),
    onHoverEnd: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  };

  const visual = (ratio: string, sizes: string, chipPosition?: "bl" | "br" | "tl") => (
    <motion.div style={{ skewY }} className="will-change-transform">
      <Link
        to={to}
        data-cursor="view"
        aria-label={`Ver o case study de ${project.title}`}
        className="block rounded-[var(--cms-radius)]"
      >
        <ProjectVisual
          project={project}
          ratio={isMobile ? mobileRatio : ratio}
          sizes={sizes}
          hovered={hovered}
          chipPosition={chipPosition}
        objectPosition={project.objectPosition}
        />
      </Link>
    </motion.div>
  );

  switch (project.layout) {
    case "full":
      return (
        <motion.article ref={itemRef} {...bind} className="mx-auto max-w-[1400px]">
          {visual("21 / 10", "(min-width: 1500px) 1400px, 92vw", "bl")}
          <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-12">
            <Meta project={project} hovered={hovered} className="md:col-span-7 lg:col-span-6" />
          </div>
        </motion.article>
      );

    case "right":
      return (
        <motion.article
          ref={itemRef}
          {...bind}
          className="mx-auto grid max-w-[1400px] items-end gap-10 md:grid-cols-12 md:gap-8"
        >
          <div className="order-2 md:order-1 md:col-span-4 md:pb-4">
            <Meta project={project} hovered={hovered} titleSize="text-[clamp(34px,4vw,64px)]" />
          </div>
          <div className="order-1 md:order-2 md:col-span-8 md:col-start-5">
            {visual("4 / 3", "(min-width: 1500px) 930px, 62vw", "br")}
          </div>
        </motion.article>
      );

    case "left":
      return (
        <motion.article
          ref={itemRef}
          {...bind}
          className="mx-auto grid max-w-[1400px] items-start gap-10 md:grid-cols-12 md:gap-8"
        >
          <div className="md:col-span-8 lg:col-span-7">
            {visual("3 / 2", "(min-width: 1500px) 820px, 58vw", "tl")}
          </div>
          <div className="md:col-span-4 md:col-start-9 md:pt-6 lg:col-span-4 lg:col-start-9">
            <Meta project={project} hovered={hovered} titleSize="text-[clamp(34px,4vw,64px)]" />
          </div>
        </motion.article>
      );

    case "center":
    default:
      return (
        <motion.article ref={itemRef} {...bind} className="mx-auto flex max-w-[1400px] flex-col items-center">
          <div className="w-full md:w-[min(880px,66vw)]">
            {visual("16 / 10", "(min-width: 1230px) 880px, 66vw", "bl")}
          </div>
          <Meta
            project={project}
            hovered={hovered}
            align="center"
            className="mt-8 md:mt-12"
            titleSize="text-[clamp(40px,6vw,96px)]"
          />
        </motion.article>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Giant scroll-driven word                                             */
/* ------------------------------------------------------------------ */
function GiantWord() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", reduce ? "6%" : "-28%"]);
  return (
    <div ref={ref} aria-hidden className="mt-12 select-none overflow-hidden md:mt-16">
      <motion.div
        style={{ x }}
        className="display whitespace-nowrap text-[clamp(72px,15vw,240px)] uppercase leading-[0.9] text-fg/[0.06]"
      >
        Projetos — Selecionados — Projetos
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sticky counter (desktop) — rolls between indices                     */
/* ------------------------------------------------------------------ */
function Counter({ current }: { current: number }) {
  const projects = useProjects();
  return (
    <div className="pointer-events-none sticky top-[45vh] z-20 hidden h-0 md:block" aria-hidden>
      <div className="flex items-center gap-3 text-muted">
        <span className="relative block h-[1.1em] w-[2ch] overflow-hidden text-[15px] font-medium leading-none tabular-nums text-fg">
          {projects.map((p, i) => (
            <motion.span
              key={p.slug}
              className="absolute inset-0"
              animate={{ y: `${(i - current) * 100}%`, opacity: i === current ? 1 : 0 }}
              transition={springs.soft}
            >
              {p.index}
            </motion.span>
          ))}
        </span>
        <span className="h-px w-8 bg-fg/20" />
        <span className="eyebrow">{String(projects.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */
export function Work() {
  const site = useSite();
  const projects = useProjects();
  const [current, setCurrent] = useState(0);
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16 pb-28 md:pb-44">
      <div className="gutter mx-auto max-w-[1400px]">
        <SectionLabel right={`(${String(projects.length).padStart(2, "0")})`}>
          {site.intro.workLabel}
        </SectionLabel>
        <h2 id="work-title" className="mt-10 md:mt-14">
          <Chars
            as="span"
            text={site.intro.workTitle}
            stagger={0.014}
            className="display-md block text-huge max-w-[14ch]"
          />
        </h2>
      </div>

      <GiantWord />

      <div className="gutter relative">
        <Counter current={current} />
        <div className="mt-16 flex flex-col gap-28 md:mt-24 md:gap-52">
          {projects.map((p) => (
            <WorkItem key={p.slug} project={p} onEnter={setCurrent} />
          ))}
        </div>
      </div>

      {/* Index — every project, cursor preview */}
      <div className="gutter mt-32 md:mt-48">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel right="(Índice)">Todos os projetos</SectionLabel>
          <div className="mt-8 md:mt-12">
            <WorkIndex />
          </div>
        </div>
      </div>
    </section>
  );
}
