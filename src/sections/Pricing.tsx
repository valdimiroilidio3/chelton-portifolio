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
 * Planos e preços com conversão de moeda em tempo real. O plano destacado
 * usa a superfície escura do design system (bg-fg / text-bg).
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

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12">
          <h2 id="pricing-title" className="md:col-span-7">
            <Chars as="span" text={pricing.title} stagger={0.018} className="display-md block text-huge" lift />
          </h2>
          <Reveal delay={0.1} className="md:col-span-4 md:col-start-9 md:self-end">
            <p className="body-lg max-w-[36ch] text-muted">{pricing.subtitle}</p>
          </Reveal>
        </div>

        {/* Seletor de moeda */}
        <Reveal delay={0.05} className="mt-10 md:mt-14">
          <fieldset>
            <legend className="eyebrow mb-3 text-muted">💱 {pricing.currencyLabel}</legend>
            <div className="flex flex-wrap gap-2">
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
                      "relative rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors duration-200",
                      isActive ? "border-fg text-bg" : "hairline text-muted hover:text-fg",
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
          className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3 md:gap-5"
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
                className={cn(
                  "grain relative flex flex-col overflow-hidden rounded-[10px] border p-7 md:p-9",
                  dark ? "border-fg bg-fg text-bg" : "hairline bg-bg text-fg",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {plan.badge && (
                    <span
                      className={cn(
                        "eyebrow rounded-full border px-3 py-1.5",
                        dark ? "border-white/20 text-white/80" : "hairline text-muted",
                      )}
                    >
                      {plan.badge}
                    </span>
                  )}
                  {plan.recommended && (
                    <span className="eyebrow inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      Recomendado
                    </span>
                  )}
                </div>

                <h3 className="display-md mt-7 text-[clamp(26px,2.4vw,36px)] leading-[1.02] tracking-[-0.03em]">
                  {plan.title}
                </h3>
                <p className={cn("mt-4 text-[15px] leading-relaxed", dark ? "text-white/60" : "text-muted")}>
                  {plan.description}
                </p>

                <div className="mt-8 flex flex-wrap items-baseline gap-x-2 gap-y-1">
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

                <ul className="mt-8 flex flex-col gap-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[15px] leading-snug">
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                          dark ? "bg-white/12 text-bg" : "bg-fg/[0.07] text-fg",
                        )}
                      >
                        <Check size={12} strokeWidth={2.25} />
                      </span>
                      <span className={dark ? "text-white/85" : "text-fg/90"}>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-9">
                  <PillButton tone={dark ? "light" : "dark"} onClick={() => openDialog(plan.title)} className="w-full justify-center">
                    {plan.cta}
                  </PillButton>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        <Reveal className="mt-8 md:mt-10">
          <ul className="flex flex-col gap-2 text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
            {pricing.notes.map((n, i) => (
              <li key={n} className="eyebrow flex items-center gap-4">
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
