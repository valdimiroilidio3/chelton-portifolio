import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { SectionLabel } from "@/components/ui";
import { testimonials, testimonialsLabel } from "@/data/testimonials";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { easeExpo, springs } from "@/lib/motion";

/**
 * Depoimentos. Uma citação de cada vez, com contador "n / total" e setas
 * quando há mais do que um. Transições só em opacity/transform.
 */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  const reduce = usePrefersReducedMotion();
  const count = testimonials.length;
  const current = testimonials[Math.min(index, count - 1)];
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  if (!current) return null;

  return (
    <section aria-labelledby="testimonials-title" className="gutter pb-28 md:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel right={testimonialsLabel.right}>{testimonialsLabel.label}</SectionLabel>
        <h2 id="testimonials-title" className="sr-only">
          {testimonialsLabel.label}
        </h2>

        <div className="mt-10 grid gap-6 md:mt-16 md:grid-cols-12 md:gap-8">
          <span
            aria-hidden
            className="display-md select-none text-[clamp(96px,12vw,200px)] leading-[0.8] tracking-[-0.06em] text-fg/15 md:col-span-2"
          >
            “
          </span>

          <div className="md:col-span-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={index}
                initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -12 }}
                transition={{ duration: 0.7, ease: easeExpo }}
              >
                <blockquote className="headline max-w-[26ch] text-[clamp(26px,3.2vw,50px)] leading-[1.12] tracking-[-0.022em]">
                  “{current.quote}”
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  <img
                    src={current.avatar}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-12 rounded-full object-cover grayscale"
                  />
                  <div>
                    <span className="block text-[15px] font-medium tracking-[-0.01em]">{current.name}</span>
                    <span className="block text-[15px] text-muted">{current.role}</span>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>

            <div className="mt-10 flex items-center justify-between border-t hairline pt-5 md:mt-14">
              <span className="eyebrow text-muted tabular-nums">
                {index + 1} / {count}
              </span>
              {count > 1 && (
                <div className="flex items-center gap-2">
                  {([-1, 1] as const).map((dir) => (
                    <motion.button
                      key={dir}
                      type="button"
                      onClick={() => go(dir)}
                      aria-label={dir === 1 ? "Depoimento seguinte" : "Depoimento anterior"}
                      data-cursor="link"
                      whileTap={{ scale: 0.94 }}
                      transition={springs.snappy}
                      className="flex h-11 w-11 items-center justify-center rounded-full border hairline text-fg transition-colors duration-300 hover:bg-fg hover:text-bg"
                    >
                      {dir === 1 ? <ArrowRight size={16} strokeWidth={1.75} /> : <ArrowLeft size={16} strokeWidth={1.75} />}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
