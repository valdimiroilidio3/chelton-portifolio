import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";
import { ArrowDown } from "lucide-react";
import heroMobile from "@/assets/hero-mobile.webp";
import { BrandMark } from "@/components/BrandMark";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { Magnetic } from "@/components/Magnetic";
import { Reveal } from "@/components/Reveal";
import { RepelField } from "@/components/RepelField";
import { Chars } from "@/components/SplitText";
import { useSite } from "@/admin/store";
import { useApp } from "@/lib/app-context";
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
  const { setNavOnDark, scrollTo } = useApp();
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

  const contactLabel =
    site.nav.find((item) => item.id === "contact")?.label ?? "Contacto";

  /* Placa (mobile / retrato): wallpaper por omissão ou imagem escolhida no CMS */
  const plateSrc = site.hero.image || heroMobile;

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
              src={plateSrc}
              alt=""
              fetchPriority="high"
              decoding="async"
              className={cn(
                "h-full w-full object-cover object-center contrast-[1.05] brightness-[0.95]",
                /* Por omissão o wallpaper mobile é a arte a cores; uploads
                   personalizados mantêm a tratativa B&W da placa. */
                plateSrc !== heroMobile && "grayscale",
              )}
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

      {/*
        ═══════════ Primeira dobra — copy editorial ═══════════
        A entrada é montada com o componente (não espera por `ready`):
        anima enquanto a cortina do intro ainda está a descer, por isso a
        dobra é legível no momento em que ela levanta — progressiva, sem
        atrasar o acesso ao conteúdo.
      */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="gutter relative z-10 flex h-full flex-col justify-end pb-28 md:pb-24"
      >
        {/* Identidade — nome e posicionamento, imediatamente compreensíveis */}
        <Reveal
          show
          delay={0.15}
          y={16}
          className="gutter absolute inset-x-0 top-[92px] md:top-[104px]"
        >
          <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-x-3 gap-y-1">
            <BrandMark className="size-[22px]" tone={ink ? "dark" : "light"} />
            <span
              className={cn(
                "text-[14px] font-medium tracking-[-0.01em]",
                ink ? "text-[#0a2a52]" : "text-white",
              )}
            >
              {site.name}
            </span>
            <span
              className={cn("eyebrow", ink ? "text-[#123a66]/70" : "text-white/70")}
            >
              {site.role}
            </span>
            <span
              aria-hidden
              className={cn(
                "hidden h-3 w-px lg:block",
                ink ? "bg-[#123a66]/30" : "bg-white/30",
              )}
            />
            <span
              className={cn(
                "eyebrow hidden lg:block",
                ink ? "text-[#123a66]/50" : "text-white/50",
              )}
            >
              {site.route}
            </span>
          </div>
        </Reveal>

        <div className="mx-auto w-full max-w-[1400px]">
          {/* Headline curto, escala editorial — frase não maiúscula */}
          <div className="relative w-fit max-w-full">
            <h1
              className={cn(
                "display text-hero",
                /* <520px: 64px min would overflow "com intenção." — scale with
                   the viewport so the two-line structure never breaks */
                "max-[520px]:text-[12.5vw]",
                ink && "text-[#08284f]",
              )}
            >
              {site.hero.headline.map((line, i) => (
                <Chars
                  key={line}
                  as="span"
                  text={line}
                  show
                  delay={0.2 + i * 0.16}
                  stagger={0.045}
                  duration={1.2}
                  lift
                  className="block"
                />
              ))}
            </h1>
            {/* One-time light sweep across the headline */}
            {!reduce && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)] mix-blend-overlay"
                initial={{ left: "-40%", opacity: 0 }}
                animate={{ left: "140%", opacity: [0, 1, 0] }}
                transition={{ duration: 1.3, ease: easeExpo, delay: 1.15 }}
              />
            )}
          </div>

          {/* Rail inferior assimétrico — leitura à esquerda, acções à direita */}
          <div className="mt-9 grid grid-cols-1 items-end gap-7 md:mt-12 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-6 lg:col-span-5">
              <Reveal show delay={0.7} y={20}>
                <p
                  className={cn(
                    "body-lg max-w-[38ch]",
                    ink ? "text-[#123a66]/85" : "text-white/85",
                  )}
                >
                  {site.hero.sub}
                </p>
              </Reveal>
              <Reveal show delay={0.88} y={14} className="mt-4">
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

            <Reveal
              show
              delay={0.8}
              y={20}
              className="flex flex-wrap gap-3 md:col-span-6 md:justify-end lg:col-span-7 lg:col-start-6"
            >
              <Magnetic>
                <button
                  type="button"
                  onClick={() => scrollTo("#work", { offset: -8 })}
                  data-cursor="link"
                  className={cn(
                    "group inline-flex min-h-[46px] items-center gap-2.5 rounded-full px-7 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-300",
                    ink
                      ? "bg-[#0a2a52] text-[#eaf5ff] hover:bg-[#0e3d70]"
                      : "bg-bg text-fg hover:bg-white",
                  )}
                >
                  {site.ui.exploreWork}
                  <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                </button>
              </Magnetic>
              <Magnetic>
                <button
                  type="button"
                  onClick={() => scrollTo("#contact", { offset: -8 })}
                  data-cursor="link"
                  className={cn(
                    "group inline-flex min-h-[46px] items-center rounded-full px-7 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-300",
                    ink
                      ? "border border-[#0a2a52]/30 text-[#0a2a52] hover:border-[#0a2a52]/55 hover:bg-[#0a2a52]/[0.06]"
                      : "border border-white/45 text-white hover:bg-white/10",
                  )}
                >
                  {contactLabel}
                </button>
              </Magnetic>
            </Reveal>
          </div>
        </div>
      </motion.div>

      {/* Marca fantasma — elemento distintivo da identidade no espaço
          negativo superior (variação a tinta apenas; a placa fica limpa) */}
      {ink && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.55, duration: 1.5, ease: easeExpo }}
          className="pointer-events-none absolute right-[7%] top-[22%] z-10 hidden lg:block"
        >
          <div className="hero-halo-float relative size-[176px] xl:size-[216px]">
            <BrandMark className="size-full opacity-[0.16]" />
            <div className="spin-slow absolute -inset-6 rounded-full border border-dashed border-[#0a2a52]/40" />
            <div
              className="spin-slow absolute -inset-[34px] rounded-full border border-[#0a2a52]/20"
              style={{ animationDirection: "reverse", animationDuration: "95s" }}
            />
          </div>
        </motion.div>
      )}

      {/* Bottom rail: scroll hint — assenta quando a dobra já abriu */}
      <motion.div
        className="gutter absolute inset-x-0 bottom-0 z-20 flex items-center justify-between pb-6 md:pb-7"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.3 }}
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
