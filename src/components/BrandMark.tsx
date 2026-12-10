import { cn } from "@/utils/cn";

/**
 * Símbolo oficial do portfólio — geometria de
 * `assets/brand/chelton-mahoze-mark.svg` (única fonte de verdade,
 * rasters via `npm run icons`): quadrado 64×64 rx14 + ponto r9.
 *
 * `tone="dark"` (default) mantém as cores oficiais para superfícies
 * claras; `tone="light"` inverte para superfícies escuras.
 */
export function BrandMark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("shrink-0", className)}>
      <rect width="64" height="64" rx="14" fill={dark ? "#111111" : "#F5F5F2"} />
      <circle cx="32" cy="32" r="9" fill={dark ? "#F5F5F2" : "#111111"} />
    </svg>
  );
}
