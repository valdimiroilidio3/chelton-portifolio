import { Fragment } from "react";
import { motion } from "motion/react";
import type { ElementType } from "react";
import { easeExpo, viewportOnce } from "@/lib/motion";
import { cn } from "@/utils/cn";

interface CharsProps {
  text: string;
  className?: string;
  as?: ElementType;
  /** Controlled mode — when defined drives the animation instead of viewport */
  show?: boolean;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Letters lift on hover (fine pointers only) */
  lift?: boolean;
  /** Add a subtle rotation to the rise */
  tilt?: boolean;
}

/**
 * Per-character reveal. Each letter rises out of a per-word clipping mask
 * with a small blur, staggered. Full text is kept for assistive tech.
 * transform + opacity + filter only; the DOM count is proportional to the
 * headline length, so keep it for display type.
 *
 * O espaço entre palavras é um nó de texto FORA do `inline-block` de cada
 * palavra: dentro dele seria cortado como trailing whitespace (palavras
 * coladas, sem ponto de quebra — transbordo em ecrãs pequenos).
 */
export function Chars({
  text,
  className,
  as = "span",
  show,
  delay = 0,
  stagger = 0.028,
  duration = 1.05,
  lift = false,
  tilt = true,
}: CharsProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = (motion as any)[as as string] ?? motion.span;
  const words = text.split(" ");
  let i = 0;

  return (
    <Comp
      className={cn(lift && "lift-chars", className)}
      initial="hidden"
      {...(show === undefined
        ? { whileInView: "show", viewport: viewportOnce }
        : { animate: show ? "show" : "hidden" })}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <Fragment key={`${word}-${w}`}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] pr-[0.06em] -mr-[0.06em] pl-[0.03em] -ml-[0.03em] align-bottom">
              {word.split("").map((ch, c) => {
                const idx = i++;
                return (
                  <motion.span
                    key={`${ch}-${c}`}
                    className="char"
                    variants={{
                      hidden: {
                        y: "115%",
                        opacity: 0,
                        rotate: tilt ? 8 : 0,
                        filter: "blur(6px)",
                      },
                      show: {
                        y: "0%",
                        opacity: 1,
                        rotate: 0,
                        filter: "blur(0px)",
                        transition: {
                          duration,
                          ease: easeExpo,
                          delay: delay + idx * stagger,
                        },
                      },
                    }}
                    style={{ transformOrigin: "0% 100%" }}
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Comp>
  );
}

/* ------------------------------------------------------------------ */
/* Word reveal — each word rises out of a clipping mask                */
/* ------------------------------------------------------------------ */
interface WordsProps {
  text: string;
  className?: string;
  as?: ElementType;
  delay?: number;
  stagger?: number;
  duration?: number;
  show?: boolean;
  lang?: string;
}

export function Words({
  text,
  className,
  as = "p",
  delay = 0,
  stagger = 0.035,
  duration = 0.95,
  show,
  lang,
}: WordsProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = (motion as any)[as as string] ?? motion.p;
  const words = text.split(" ");

  return (
    <Comp
      className={cn(className)}
      lang={lang}
      initial="hidden"
      {...(show === undefined
        ? { whileInView: "show", viewport: viewportOnce }
        : { animate: show ? "show" : "hidden" })}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span aria-hidden>
            <span className="inline-block overflow-hidden align-bottom pb-[0.16em] -mb-[0.16em] pr-[0.04em] -mr-[0.04em] pl-[0.03em] -ml-[0.03em]">
              <motion.span
                className="inline-block will-change-transform"
                variants={{
                  hidden: { y: "110%", opacity: 0 },
                  show: {
                    y: "0%",
                    opacity: 1,
                    transition: { duration, ease: easeExpo, delay: delay + i * stagger },
                  },
                }}
              >
                {word}
              </motion.span>
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Comp>
  );
}
