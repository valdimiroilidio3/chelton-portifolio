import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { springs } from "@/lib/motion";

type CursorState = "default" | "view" | "link" | "cta";

const SIZE: Record<CursorState, number> = {
  default: 12,
  link: 30,
  cta: 20,
  view: 92,
};

/**
 * Minimal custom cursor. Desktop only (hover + fine pointer).
 * State is read from the nearest `[data-cursor]` attribute so components
 * don't need to know about it.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduce = usePrefersReducedMotion();
  const [state, setState] = useState<CursorState>("default");
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const visibleRef = useRef(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const cfg = reduce
    ? { stiffness: 2000, damping: 100, mass: 0.2 }
    : { stiffness: 700, damping: 50, mass: 0.45 };
  const sx = useSpring(x, cfg);
  const sy = useSpring(y, cfg);

  useEffect(() => {
    if (!fine) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      const target = e.target as Element | null;
      const el = target?.closest?.("[data-cursor]") as HTMLElement | null;
      const next = (el?.dataset.cursor as CursorState | undefined) ?? "default";
      setState((prev) => (prev === next ? prev : next));
    };
    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("blur", onUp);

    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onUp);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  const size = SIZE[state];
  const isView = state === "view";

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[120]"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className={cn(
          "flex items-center justify-center rounded-full",
          isView ? "bg-fg text-bg" : "bg-white mix-blend-difference",
        )}
        style={{ translate: "-50% -50%" }}
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.82 : 1,
        }}
        transition={springs.snappy}
      >
        <motion.span
          className="eyebrow select-none"
          animate={{ opacity: isView ? 1 : 0, scale: isView ? 1 : 0.6 }}
          transition={{ duration: 0.25 }}
        >
          Ver
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
