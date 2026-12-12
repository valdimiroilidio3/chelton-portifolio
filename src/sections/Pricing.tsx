import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { Chars } from "@/components/SplitText";
import { StartProjectDialog } from "@/components/StartProjectDialog";
import { PillButton, SectionLabel } from "@/components/ui";
import { currencies, formatPrice, pricing, type CurrencyCode } from "@/data/pricing";
import { easeExpo, springs, viewportOnce } from "@/lib/motion";
import { cn } from "@/utils/cn";

/** Moeda escolhida — lembrada entre visitas. */
const CURRENCY_KEY = "chelton-currency";

function readCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY) as CurrencyCode | null;
    if (saved && currencies.some((c) => c.code === saved)) return saved;
  } catch {
    /* localStorage indisponível */
  }
  return "EUR";
}

/**
 * Planos e preços com conversão de moeda em tempo real.
 *
 * Apresentação seguindo a referência: cabeçalho centrado, seletor de moeda
 * em formato de interruptor segmentado (pista com pílula deslizante) e
 * cartões flutuantes de cantos generosos — o plano recomendado usa a
 * superfície escura do design system e é elevado acima/abaixo dos restantes
 * (md:-my-5), como no original.
 */
export function Pricing() {
  const [currency, setCurrency] = useState<CurrencyCode>(readCurrency);
  const [dialog, setDialog] = useState(false);
  const [planName, setPlanName] = useState<string | null>(null);
  const active = currencies.find((c) => c.code === currency) ?? currencies[0];

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      /* ignorar */
    }
  }, [currency]);

  const openDialog = (plan?: string) => {
    setPlanName(plan ?? null);
    setDialog(true);
  };

  return (
    <section aria-labelledby="pricing-title" className="gutter pb-28 md:pb-44">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel right={pricing.right}>{pricing.label}</SectionLabel>

        {/* Cabeçalho centrado */}
        <div className="mx-auto mt-10 max-w-[900px] text-center md:mt-16">
          <h2 id="pricing-title">
            <Chars as="span" text={pricing.title} stagger={0.018} className="display-md block text-huge" lift />
          </h2>
          <Reveal delay={0.1}>
            <p className="body-lg mx-auto mt-5 max-w-[54ch] text-muted">{pricing.subtitle}</p>
          </Reveal>
        </div>

        {/* Seletor de moeda — interruptor segmentado (pílula deslizante) */}
        <Reveal delay={0.06} className="mt-9 flex justify-center md:mt-11">
          <fieldset>
            <legend className="sr-only">Selecionar moeda</legend>
            <div className="flex items-center gap-1 rounded-full border hairline bg-fg/[0.04] p-1">
              {currencies.map((c) => {
                const isActive = c.code === active.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    aria-pressed={isActive}
                    data-cursor="link"
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200",
                      isActive ? "text-bg" : "text-muted hover:text-fg",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="currency-chip"
                        className="absolute inset-0 -z-10 rounded-full bg-fg"
                        transition={springs.snappy}
                      />
                    )}
                    {c.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </Reveal>

        {/* Planos */}
        <motion.div
          className="mt-10 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
        >
          {pricing.plans.map((plan) => {
            const dark = !!plan.recommended;
            return (
              <motion.article
                key={plan.title}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: easeExpo } },
                }}
                whileHover={{ y: -6, transition: { duration: 0.5, ease: easeExpo } }}
                className={cn(
                  "grain relative flex flex-col overflow-hidden rounded-[20px] p-7 transition-shadow duration-500 md:p-9",
                  dark
                    ? "bg-fg text-bg shadow-[0_28px_64px_-28px_rgba(17,17,17,0.5)] md:-my-5"
                    : "bg-white text-fg shadow-[0_1px_2px_rgba(17,17,17,0.04),0_16px_40px_-16px_rgba(17,17,17,0.14)] hover:shadow-[0_2px_4px_rgba(17,17,17,0.05),0_28px_56px_-20px_rgba(17,17,17,0.2)]",
                )}
              >
                {/* Distintivo do plano */}
                {plan.badge && (
                  <div>
                    <span
                      className={cn(
                        "eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1.5",
                        dark ? "bg-accent text-white" : "hairline border text-muted",
                      )}
                    >
                      {dark && (
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                      {plan.badge}
                    </span>
                  </div>
                )}

                <h3 className="display-md mt-6 text-[clamp(24px,2vw,30px)] leading-[1.05] tracking-[-0.03em]">
                  {plan.title}
                </h3>
                <p className={cn("mt-3 text-[14.5px] leading-relaxed", dark ? "text-white/60" : "text-muted")}>
                  {plan.description}
                </p>

                {/* Preço */}
                <div className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className={cn("eyebrow", dark ? "text-white/50" : "text-muted")}>{plan.priceLabel}</span>
                  <motion.span
                    key={active.code}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: easeExpo }}
                    className="display-md text-[clamp(40px,4vw,58px)] leading-none tracking-[-0.04em] tabular-nums"
                  >
                    {formatPrice(plan.priceEur, active)}
                  </motion.span>
                </div>

                {/* CTA — depois do preço, como na referência */}
                <div className="mt-7">
                  <PillButton tone={dark ? "light" : "dark"} onClick={() => openDialog(plan.title)} className="w-full justify-center">
                    {plan.cta}
                  </PillButton>
                </div>

                {/* Incluído */}
                <div className={cn("mt-8 border-t pt-6", dark ? "border-white/10" : "hairline")}>
                  <p className={cn("text-[13px] font-semibold tracking-[-0.01em]", dark ? "text-white/70" : "text-fg")}>
                    Incluído
                  </p>
                  <ul className="mt-4 flex flex-col gap-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[14.5px] leading-snug">
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                            dark ? "border-white/25 text-white/85" : "hairline text-fg/70",
                          )}
                        >
                          <Check size={11} strokeWidth={2} />
                        </span>
                        <span className={dark ? "text-white/85" : "text-fg/90"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        <Reveal className="mt-10 md:mt-14">
          <ul className="flex flex-col items-center gap-2 text-muted sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-4">
            {pricing.notes.map((n, i) => (
              <li key={n} className="eyebrow flex items-center justify-center gap-4">
                {i > 0 && <span aria-hidden className="hidden h-1.5 w-1.5 rounded-full bg-accent sm:inline-block" />}
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <StartProjectDialog
        open={dialog}
        onClose={() => {
          setDialog(false);
          setPlanName(null);
        }}
        preset={planName ? { message: `Plano: ${planName}` } : undefined}
      />
    </section>
  );
}
