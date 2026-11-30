import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Reveal } from "@/components/Reveal";
import { Chars } from "@/components/SplitText";
import { SectionLabel } from "@/components/ui";
import { useSite } from "@/admin/store";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { easeExpo, viewportOnce } from "@/lib/motion";

/** Row whose letters ripple upward on hover (CSS, fine pointer only). */
function Row({ item, index }: { item: string; index: number }) {
  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeExpo } },
      }}
      className="sweep-row group -mx-4 flex items-baseline justify-between px-4 py-4 md:py-5"
    >
      <span className="headline lift-chars text-[clamp(20px,2vw,30px)] transition-colors duration-300 group-hover:text-bg">
        {item.split("").map((ch, i) => (
          <span
            key={i}
            className="char"
            style={{ transitionDelay: `${i * 12}ms` }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
      <span className="eyebrow text-muted transition-colors duration-300 group-hover:text-bg/70">
        {String(index + 1).padStart(2, "0")}
      </span>
    </motion.li>
  );
}

function List({ title, items, offset = 0 }: { title: string; items: readonly string[]; offset?: number }) {
  return (
    <div>
      <Reveal>
        <span className="eyebrow text-muted">{title}</span>
      </Reveal>
      <motion.ul
        className="mt-6 divide-y divide-black/10 border-y hairline"
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: offset } } }}
      >
        {items.map((item, i) => (
          <Row key={item} item={item} index={i} />
        ))}
      </motion.ul>
    </div>
  );
}

export function Skills() {
  const site = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["30%", reduce ? "30%" : "-30%"]);

  return (
    <section ref={ref} aria-labelledby="skills-title" className="relative overflow-hidden pb-28 md:pb-44">
      {/* Vertical outlined word drifting behind */}
      <motion.span
        aria-hidden
        style={{ y }}
        className="text-outline pointer-events-none absolute right-[-2vw] top-0 z-0 hidden select-none text-[18vw] font-medium leading-none tracking-[-0.05em] text-fg/25 [writing-mode:vertical-rl] lg:block"
      >
        CRAFT
      </motion.span>

      <div className="gutter relative z-10">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel right={site.ui.capabilities}>{site.ui.whatIDo}</SectionLabel>
          <h2 id="skills-title" className="mt-10 md:mt-14">
            <Chars as="span" text="Ferramentas e prática." stagger={0.02} className="display-md block text-huge" lift />
          </h2>
          <div className="mt-12 grid gap-14 md:mt-20 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-6 lg:col-span-5">
              <List title={site.ui.practice} items={site.skills.practice} />
            </div>
            <div className="md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-8">
              <List title={site.ui.tools} items={site.skills.tools} offset={0.1} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
