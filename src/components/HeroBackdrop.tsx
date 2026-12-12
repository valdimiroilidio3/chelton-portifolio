import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import softImg from "@/assets/cherub-soft.webp";
import skyImg from "@/assets/cherub-sky.webp";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";

/**
 * HeroBackdrop — celestial desktop backdrop (fully parallax).
 *
 * The artwork is split into two depth planes cut from the same photo:
 *   FAR  — a pre-blurred plate, so the planes can separate without ghosting
 *   NEAR — the sharp photo, feathered with a CSS mask that melts into FAR
 * Both planes drift at different speeds (scroll + pointer + scene tilt) while
 * ambient loops keep the scene alive: rolling mist, a pulsing star flare,
 * a breathing halo, drifting light rays and twinkling sparkles.
 *
 * Star/halo anchors are measured on the source canvas and mapped through the
 * object-cover crop on every resize, so the effects stay locked to the art.
 *
 * Living gaze — the artwork is a single flat raster, so the eyes are driven
 * by composition, not geometry: a feathered window over the middle angel's
 * eyes contains a duplicate of the photo that slides a few pixels toward the
 * cursor (iris), while the window itself rides a fifth of that motion (lids).
 * The sensor is hero-relative, desktop-only (hover + fine pointer), with a
 * central dead zone, smoothstep ramp and gradual return to neutral; springs
 * feed GPU transforms only — no React state, no layout reads per move.
 */

/** Natural size of the artwork — anchors are fractions of this canvas. */
const IW = 1672;
const IH = 941;
/** Star core + halo ellipse, located by pixel analysis of the source. */
const STAR = { x: 0.5, y: 0.0955 };
const HALO = { x: 0.4486, y: 0.337, w: 0.104, h: 0.044 };
/** Middle angel's eyes (fractions of the source canvas) — measured from a face crop. */
const EYES = [
  { fx: 0.48786, fy: 0.48534 },
  { fx: 0.51776, fy: 0.49065 },
];

/**
 * Soft elliptical feather. The solid core (≤55%) is sized so the whole
 * subject — star, halo, wings, cherubs — stays fully opaque (no ghosting
 * against the far plane), while the frame edges melt into the blur.
 */
const NEAR_MASK =
  "radial-gradient(ellipse 66% 77% at 50% 52%, #000 55%, rgba(0,0,0,0.72) 78%, rgba(0,0,0,0) 100%)";

type Wisp = {
  x: number;
  y: number;
  w: number;
  h: number;
  o: number;
  dur: number;
  delay: number;
  front?: boolean;
};

/**
 * Mist bands. Back wisps hug the frame edges where the near plane fades
 * (they live behind the artwork); front wisps roll across the subject.
 */
const WISPS: Wisp[] = [
  { x: -8, y: 2, w: 44, h: 15, o: 0.5, dur: 38, delay: -4 },
  { x: 58, y: 4, w: 48, h: 16, o: 0.5, dur: 46, delay: -20 },
  { x: -10, y: 42, w: 30, h: 14, o: 0.4, dur: 55, delay: -32 },
  { x: -10, y: 85, w: 66, h: 22, o: 0.75, dur: 42, delay: -12, front: true },
  { x: 52, y: 91, w: 62, h: 20, o: 0.7, dur: 50, delay: -28, front: true },
  { x: 28, y: 57, w: 42, h: 14, o: 0.38, dur: 60, delay: -45, front: true },
];

/** Deterministic pseudo-random so the field is stable between renders. */
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function HeroBackdrop({ progress }: { progress: MotionValue<number> }) {
  const reduce = usePrefersReducedMotion();
  const fine = useFinePointer();

  /* Layout box of the planes (transform-free) → object-cover mapping */
  const plateRef = useRef<HTMLImageElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = plateRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  /* Pointer — normalised to the HERO box; slow springs feed tilt + parallax */
  const rootRef = useRef<HTMLDivElement>(null);
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const sx = useSpring(nx, { stiffness: 45, damping: 18, mass: 1.6 });
  const sy = useSpring(ny, { stiffness: 45, damping: 18, mass: 1.6 });
  /* Gaze — near-critical damping (ζ≈0.95): soft organic lag, no overshoot,
     no jitter. Quicker than the scene springs so the look lands first. */
  const gx = useSpring(nx, { stiffness: 100, damping: 19, mass: 1 });
  const gy = useSpring(ny, { stiffness: 100, damping: 19, mass: 1 });
  /* Iris slide inside the orbits — bounded to ±6px / ±4px, comfortably
     inside the feathered window's solid core: never leaves the socket */
  const eyeX = useTransform(gx, (v) => v * 12);
  const eyeY = useTransform(gy, (v) => v * 8);
  /* Lids + surrounding shadow follow a fifth of the gaze — an extremely
     subtle second depth plane; the window travels with its content, so the
     seam stress at the feather is unchanged from the static-window case */
  const lidX = useTransform(gx, (v) => v * 2.4);
  const lidY = useTransform(gy, (v) => v * 1.6);

  /*
   * Cursor sensor — hero-relative, desktop only (hover + fine pointer).
   * The hero box is cached (measured on mount / resize / scroll), so the
   * move handler is pure arithmetic: no layout reads, no React state —
   * motion values feed springs (rAF) that drive GPU transforms.
   *
   * · central dead zone + smoothstep ramp → the gaze rests at the centre
   *   with zero-slope entry (no nervous micro-motion), monotonic at any
   *   cursor speed
   * · outside the hero, or hero scrolled away → targets return to 0 and
   *   the springs bring the eyes gradually back to neutral
   * · leaving the document (pointerout without relatedTarget) → neutral
   */
  useEffect(() => {
    if (!fine || reduce) return;
    const root = rootRef.current;
    if (!root) return;
    let rect = { x: 0, y: 0, w: 0, h: 0 };
    const measure = () => {
      const r = root.getBoundingClientRect();
      rect = { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true });

    const DEAD = 0.16;
    const shape = (t: number) => {
      const a = Math.abs(t);
      if (a <= DEAD) return 0;
      const u = Math.min(1, (a - DEAD) / (1 - DEAD));
      return (t < 0 ? -1 : 1) * u * u * (3 - 2 * u) * 0.5;
    };
    const neutral = () => {
      nx.set(0);
      ny.set(0);
    };
    const onMove = (e: PointerEvent) => {
      const vh = window.innerHeight;
      const outside =
        !rect.w ||
        e.clientX < rect.x ||
        e.clientX > rect.x + rect.w ||
        e.clientY < rect.y ||
        e.clientY > rect.y + rect.h ||
        rect.y > vh ||
        rect.y + rect.h < 0;
      if (outside) {
        neutral();
        return;
      }
      nx.set(shape(((e.clientX - rect.x) / rect.w) * 2 - 1));
      ny.set(shape(((e.clientY - rect.y) / rect.h) * 2 - 1));
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) neutral();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
    };
  }, [fine, reduce, nx, ny]);

  const rotateX = useTransform(sy, [-0.5, 0.5], [2, -2]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-2.5, 2.5]);

  /* Scroll parallax — far plane crawls, foreground rushes, mist in between */
  const farY = useTransform(progress, [0, 1], ["0%", "6%"]);
  const farScale = useTransform(progress, [0, 1], [1, 1.16]);
  const nearY = useTransform(progress, [0, 1], ["0%", "16%"]);
  const nearScale = useTransform(progress, [0, 1], [1, 1.22]);
  const wispY = useTransform(progress, [0, 1], ["0%", "12%"]);
  const sparkY = useTransform(progress, [0, 1], ["0%", "26%"]);

  /* Pointer parallax depth — nearer planes chase the cursor harder */
  const farPX = useTransform(sx, (v) => v * 34);
  const farPY = useTransform(sy, (v) => v * 22);
  const nearPX = useTransform(sx, (v) => v * 64);
  const nearPY = useTransform(sy, (v) => v * 44);
  const wispPX = useTransform(sx, (v) => v * 96);
  const wispPY = useTransform(sy, (v) => v * 60);
  const sparkPX = useTransform(sx, (v) => v * 48);
  const sparkPY = useTransform(sy, (v) => v * 34);

  /* Star + halo rects in plane coordinates (cover crop of the measured box) */
  const anchors = useMemo(() => {
    const { w, h } = box;
    if (!w || !h) return null;
    const s = Math.max(w / IW, h / IH);
    const rw = IW * s;
    const rh = IH * s;
    const ox = (rw - w) / 2;
    const oy = (rh - h) / 2;
    const X = (f: number) => f * rw - ox;
    const Y = (f: number) => f * rh - oy;
    /* Feathered windows over the eyes: solid across the eye opening (plus
       gaze slack), fading onto the lids so the slide never shows a seam. */
    const rx = 14 * s + 9;
    const fx = 14 * s + 26;
    const fy = 9 * s + 19;
    const solid = Math.round((rx / fx) * 1000) / 10;
    const eyeMask = EYES.map((e) => {
      const cx = X(e.fx).toFixed(1);
      const cy = Y(e.fy).toFixed(1);
      return `radial-gradient(ellipse ${fx.toFixed(1)}px ${fy.toFixed(1)}px at ${cx}px ${cy}px, rgba(0,0,0,1) ${solid}%, rgba(0,0,0,0) 100%)`;
    }).join(", ");
    return {
      eyeMask,
      star: {
        cx: X(STAR.x),
        cy: Y(STAR.y),
        glow: rw * 0.17,
        beamH: rw * 0.34,
        beamV: rh * 0.4,
        glint: rw * 0.042,
        rayW: rw * 0.1,
        rayH: rh * 0.55,
      },
      halo: {
        cx: X(HALO.x + HALO.w / 2),
        cy: Y(HALO.y + HALO.h / 2),
        w: HALO.w * rw,
        h: HALO.h * rh,
      },
    };
  }, [box]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: 4 + rand(i + 7) * 92,
        top: 5 + rand(i + 31) * 64,
        size: 7 + rand(i + 59) * 10,
        dur: 2.6 + rand(i + 97) * 3.6,
        delay: -rand(i + 131) * 6,
        blue: rand(i + 171) > 0.55,
      })),
    [],
  );

  const mist = (front?: boolean) =>
    WISPS.filter((w) => !!w.front === !!front).map((w, i) => (
      <span
        key={front ? `f${i}` : `b${i}`}
        className="hero-wisp absolute rounded-full"
        style={{
          left: `${w.x}%`,
          top: `${w.y}%`,
          width: `${w.w}%`,
          height: `${w.h}%`,
          opacity: w.o,
          animationDuration: `${w.dur}s`,
          animationDelay: `${w.delay}s`,
          background:
            "radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0.55) 45%, rgba(255,255,255,0) 100%)",
        }}
      />
    ));

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Scene tilt — overscanned so perspective never reveals an edge */}
      <motion.div
        className="absolute inset-[-6%]"
        style={{
          rotateX,
          rotateY,
          transformPerspective: 1600,
          transformOrigin: "50% 42%",
        }}
      >
        <div className="hero-breath absolute inset-0">
          {/* FAR — blurred plate, slowest plane */}
          <motion.div
            className="absolute inset-0"
            style={{ y: farY, scale: farScale }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ x: farPX, y: farPY }}
            >
              <img
                ref={plateRef}
                src={softImg}
                alt=""
                decoding="async"
                className="h-full w-full object-cover"
              />
            </motion.div>
          </motion.div>

          {/* Mist behind the artwork */}
          <motion.div
            className="absolute inset-0"
            style={{ y: wispY }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ x: wispPX, y: wispPY }}
            >
              {mist(false)}
            </motion.div>
          </motion.div>

          {/* NEAR — sharp artwork, faster plane, feathered into FAR */}
          <motion.div
            className="absolute inset-0"
            style={{ y: nearY, scale: nearScale }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ x: nearPX, y: nearPY }}
            >
              <img
                src={skyImg}
                alt=""
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
                style={{
                  maskImage: NEAR_MASK,
                  WebkitMaskImage: NEAR_MASK,
                }}
              />

              {anchors && (
                <>
                  {/* Living gaze — a feathered window over the middle angel's
                      eyes; the artwork inside slides toward the pointer */}
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      maskImage: anchors.eyeMask,
                      WebkitMaskImage: anchors.eyeMask,
                      x: lidX,
                      y: lidY,
                    }}
                  >
                    <motion.img
                      src={skyImg}
                      alt=""
                      decoding="async"
                      className="h-full w-full object-cover"
                      style={{ x: eyeX, y: eyeY }}
                    />
                  </motion.div>

                  {/* Light rays fanning down from the star */}
                  {[-1, 1].map((dir) => (
                    <span
                      key={dir}
                      className="hero-ray absolute"
                      style={
                        {
                          left: anchors.star.cx - anchors.star.rayW / 2,
                          top: anchors.star.cy,
                          width: anchors.star.rayW,
                          height: anchors.star.rayH,
                          transformOrigin: "top center",
                          background:
                            "linear-gradient(to bottom, rgba(255,255,255,0.55), rgba(255,255,255,0) 78%)",
                          "--ray": `${dir * 15}deg`,
                        } as CSSProperties
                      }
                    />
                  ))}

                  {/* Star — core glow, flickering beams, slow-spinning glint */}
                  <span
                    className="hero-star-glow absolute rounded-full"
                    style={{
                      left: anchors.star.cx - anchors.star.glow / 2,
                      top: anchors.star.cy - anchors.star.glow / 2,
                      width: anchors.star.glow,
                      height: anchors.star.glow,
                      background:
                        "radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(226,242,255,0.55) 24%, rgba(255,255,255,0) 68%)",
                    }}
                  />
                  <span
                    className="hero-beam-h absolute"
                    style={{
                      left: anchors.star.cx - anchors.star.beamH / 2,
                      top: anchors.star.cy - 1.5,
                      width: anchors.star.beamH,
                      height: 3,
                      background:
                        "linear-gradient(90deg, transparent, rgba(255,255,255,0.95) 50%, transparent)",
                    }}
                  />
                  <span
                    className="hero-beam-v absolute"
                    style={{
                      left: anchors.star.cx - 1.5,
                      top: anchors.star.cy - anchors.star.beamV * 0.42,
                      width: 3,
                      height: anchors.star.beamV,
                      background:
                        "linear-gradient(180deg, transparent, rgba(255,255,255,0.9) 42%, rgba(255,255,255,0) 100%)",
                    }}
                  />
                  <svg
                    className="hero-glint absolute"
                    viewBox="0 0 100 100"
                    style={{
                      left: anchors.star.cx - anchors.star.glint / 2,
                      top: anchors.star.cy - anchors.star.glint / 2,
                      width: anchors.star.glint,
                      height: anchors.star.glint,
                    }}
                  >
                    <path
                      d="M50 2 C56 34 66 44 98 50 C66 56 56 66 50 98 C44 66 34 56 2 50 C34 44 44 34 50 2 Z"
                      fill="white"
                      opacity="0.92"
                    />
                  </svg>

                  {/* Halo — blue bloom + ring pulsing over the painted halo */}
                  <div
                    className="hero-halo-float absolute"
                    style={{
                      left: anchors.halo.cx - anchors.halo.w / 2,
                      top: anchors.halo.cy - anchors.halo.h / 2,
                      width: anchors.halo.w,
                      height: anchors.halo.h,
                    }}
                  >
                    <span
                      className="hero-halo-bloom absolute rounded-full"
                      style={{
                        left: "-130%",
                        top: "-320%",
                        width: "360%",
                        height: "740%",
                        background:
                          "radial-gradient(ellipse, rgba(96,170,255,0.3), rgba(96,170,255,0) 68%)",
                      }}
                    />
                    <span
                      className="hero-halo-ring absolute inset-0 rounded-full"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, rgba(70,150,255,0) 44%, rgba(88,168,255,0.95) 57%, rgba(160,215,255,0.55) 66%, rgba(90,170,255,0) 80%)",
                      }}
                    />
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Mist rolling in front of the artwork */}
          <motion.div className="absolute inset-0" style={{ y: wispY }}>
            <motion.div
              className="absolute inset-0"
              style={{ x: wispPX, y: wispPY }}
            >
              {mist(true)}
            </motion.div>
          </motion.div>

          {/* Sparkles — fastest plane, twinkling as they drift */}
          <motion.div
            className="absolute inset-0"
            style={{ y: sparkY }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ x: sparkPX, y: sparkPY }}
            >
              {sparkles.map((s, i) => (
                <span
                  key={i}
                  className="hero-twinkle hero-starlet absolute"
                  style={
                    {
                      left: `${s.left}%`,
                      top: `${s.top}%`,
                      width: s.size,
                      height: s.size,
                      animationDuration: `${s.dur}s`,
                      animationDelay: `${s.delay}s`,
                      "--sg": s.blue
                        ? "rgba(148,196,255,0.95)"
                        : "rgba(230,244,255,0.95)",
                      "--sl": s.blue
                        ? "rgba(148,196,255,0.9)"
                        : "rgba(255,255,255,0.95)",
                    } as CSSProperties
                  }
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
