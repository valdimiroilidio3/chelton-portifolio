import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";
import heroImg from "@/assets/hero.jpg";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { Reveal } from "@/components/Reveal";
import { RepelField } from "@/components/RepelField";
import { Chars } from "@/components/SplitText";
import { useSite } from "@/admin/store";
import {
  useApp,
} from "@/lib/app-context";
import {
  useFinePointer,
  useIsMobile,
  useMediaQuery,
  usePrefersReducedMotion,
} from "@/lib/hooks";
import { easeExpo } from "@/lib/motion";
import { cn } from "@/utils/cn";

/**
 * Dissolve do céu para a cor da página: a base do hero termina exatamente
 * em `var(--color-bg)`, por isso não há corte tonal com a secção seguinte.
 * `color-mix` mantém o alvo correto mesmo que o CMS mude o fundo.
 */
const SKY_DISSOLVE = [
  "linear-gradient(to top,",
  "var(--color-bg) 0%,",
  "var(--color-bg) 5%,",
  "color-mix(in srgb, var(--color-bg) 92%, transparent) 16%,",
  "color-mix(in srgb, var(--color-bg) 55%, transparent) 30%,",
  "color-mix(in srgb, var(--color-bg) 18%, transparent) 44%,",
  "color-mix(in srgb, var(--color-bg) 0%, transparent) 58%,",
  "rgba(196, 222, 250, 0.28) 100%)",
].join("");

export function Hero() {
  const site = useSite();
  const { ready, setNavOnDark } = useApp();
  const ref = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const fine = useFinePointer();

  /**
   * Desktop landscape rides the celestial artwork (ink copy on the pale sky);
   * mobile and portrait tablets keep the cinematic B&W plate with white copy.
   * The art direction is landscape-only so the wings are never cropped away.
   */
  const ink = useMediaQuery("(min-width: 1024px) and (orientation: landscape)");

  /* Scroll parallax — image drifts slower than the page, copy lifts away */
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  /* Nav sits on a dark surface while the hero is under it */
  useMotionValueEvent(scrollYProgress, "change", (v) => setNavOnDark(v < 0.9));
  useEffect(() => {
    setNavOnDark(true);
    return () => setNavOnDark(false);
  }, [setNavOnDark]);

  /* Pointer parallax — a few pixels, slow spring (mobile plate only) */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 40, damping: 20, mass: 1.4 });
  const smy = useSpring(my, { stiffness: 40, damping: 20, mass: 1.4 });
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!fine || reduce) return;
    mx.set((e.clientX / window.innerWidth - 0.5) * 18);
    my.set((e.clientY / window.innerHeight - 0.5) * 12);
  };

  return (
    <section
      ref={ref}
      aria-label="Introdução"
      onPointerMove={ink ? undefined : onMove}
      className={cn(
        "grain relative h-[100svh] min-h-[600px] w-full overflow-hidden",
        ink ? "bg-[#dceafb] text-[#0a2a52]" : "bg-[#0c0c0b] text-bg",
      )}
    >
      {ink ? (
        /* Celestial backdrop — two-plane parallax + ambient loops */
        <HeroBackdrop progress={scrollYProgress} />
      ) : (
        /* B&W cinematic image with scroll + pointer parallax */
        <motion.div className="absolute inset-0" style={{ scale: imgScale, y: imgY }}>
          <motion.div className="absolute -inset-[2%]" style={{ x: smx, y: smy }}>
            <img
              src={site.hero.image || heroImg}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center grayscale contrast-[1.08] brightness-[0.85]"
            />
          </motion.div>
        </motion.div>
      )}

      {/* Film grain overlay */}
      <div aria-hidden className="grain pointer-events-none absolute inset-0 z-[1] mix-blend-overlay opacity-50" />

      {/* Legibility gradient — sky dissolves into the page colour on desktop,
          deep scrim keeps the B&W plate readable on mobile */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0",
          !ink &&
            "bg-[linear-gradient(to_top,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0.18)_38%,rgba(0,0,0,0.1)_70%,rgba(0,0,0,0.34)_100%)]",
        )}
        style={ink ? { background: SKY_DISSOLVE } : undefined}
      />

      {/* Mouse-repel glyph field */}
      {!reduce && (
        <RepelField
          count={isMobile ? 14 : 28}
          radius={isMobile ? 120 : 165}
          className={cn(ink && "[&>span]:text-[#0e3a6b]")}
        />
      )}

      {/* Copy */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="gutter relative z-10 flex h-full flex-col justify-end pb-28 md:pb-24"
      >
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal show={ready} delay={0.35} blur className="mb-6 md:mb-9">
            <span
              className={cn(
                "eyebrow",
                ink ? "text-[#123a66]/75" : "text-white/75",
              )}
            >
              {site.hero.greeting}
            </span>
          </Reveal>

          <div className="relative w-fit">
            <h1
              className={cn(
                "display text-hero uppercase",
                ink && "text-[#08284f]",
              )}
            >
              {site.hero.headline.map((line, i) => (
                <Chars
                  key={line}
                  as="span"
                  text={line}
                  show={ready}
                  delay={0.45 + i * 0.12}
                  stagger={0.045}
                  duration={1.3}
                  lift
                  className="block"
                />
              ))}
            </h1>
            {/* One-time light sweep across the headline once it has settled */}
            {!reduce && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)] mix-blend-overlay"
                initial={{ left: "-40%", opacity: 0 }}
                animate={ready ? { left: "140%", opacity: [0, 1, 0] } : undefined}
                transition={{ duration: 1.3, ease: easeExpo, delay: 1.35 }}
              />
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 items-end gap-5 md:mt-12 md:grid-cols-12 md:gap-8">
            <Reveal show={ready} delay={0.95} className="md:col-span-5">
              <p
                className={cn(
                  "body-lg max-w-[34ch]",
                  ink ? "text-[#123a66]/85" : "text-white/85",
                )}
              >
                {site.hero.sub}
              </p>
            </Reveal>
            <Reveal show={ready} delay={1.1} className="md:col-span-4 md:col-start-9 md:text-right">
              <span
                className={cn(
                  "eyebrow",
                  ink ? "text-[#123a66]/60" : "text-white/60",
                )}
              >
                {site.hero.meta}
              </span>
            </Reveal>
          </div>
        </div>
      </motion.div>

      {/* Bottom rail: scroll hint */}
      <motion.div
        className="gutter absolute inset-x-0 bottom-0 z-20 flex items-center justify-between pb-6 md:pb-7"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.4 }}
      >
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between">
          <div
            className={cn(
              "flex items-center gap-3",
              ink ? "text-[#123a66]/70" : "text-white/60",
            )}
            aria-hidden
          >
            <span
              className={cn(
                "relative block h-9 w-px overflow-hidden",
                ink ? "bg-[#123a66]/25" : "bg-white/20",
              )}
            >
              <motion.span
                className={cn(
                  "absolute left-0 top-0 block h-3 w-px",
                  ink ? "bg-[#0a2a52]" : "bg-white",
                )}
                animate={reduce ? undefined : { y: [-12, 36] }}
                transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 }}
              />
            </span>
            <span className="eyebrow">{site.hero.scrollLabel}</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
