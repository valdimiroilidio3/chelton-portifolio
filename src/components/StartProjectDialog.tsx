import { ArrowRight, Check, Mail, MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type FormEvent } from "react";
import { useCms, useSite } from "@/admin/store";
import { easeExpo, springs } from "@/lib/motion";
import { hasWhatsapp, whatsappHref } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";

const TYPES = ["Website", "Produto digital", "Branding", "Design system", "Outro"];
const BUDGETS = ["< 1.000 €", "1.000 – 3.000 €", "3.000 – 6.000 €", "> 6.000 €", "A definir"];
const TIMELINES = ["O quanto antes", "1–2 meses", "3+ meses", "Só a explorar"];

function Chips({
  options,
  value,
  onChange,
  label,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <fieldset>
      <legend className="eyebrow mb-2.5 text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = value === o;
          return (
            <button
              key={o}
              type="button"
              onClick={() => onChange(active ? "" : o)}
              aria-pressed={active}
              data-cursor="link"
              className={cn(
                "relative rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors duration-200",
                active ? "border-fg text-bg" : "hairline text-muted hover:text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`chip-${label}`}
                  className="absolute inset-0 -z-10 rounded-full bg-fg"
                  transition={springs.snappy}
                />
              )}
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function StartProjectDialog({
  open,
  onClose,
  preset,
}: {
  open: boolean;
  onClose: () => void;
  /** Pré-preenchimento opcional (ex.: plano escolhido na secção de preços) */
  preset?: { message?: string; projectType?: string };
}) {
  const site = useSite();
  const { addLead, track } = useCms();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    projectType: "",
    budget: "",
    timeline: "",
    message: "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);

  const presetMessage = preset?.message;
  const presetType = preset?.projectType;

  useEffect(() => {
    if (open) {
      setSent(false);
      track("cta_click", "Começar uma conversa");
      if (presetMessage || presetType) {
        setForm((f) => ({
          ...f,
          message: presetMessage || f.message,
          projectType: presetType && TYPES.includes(presetType) ? presetType : f.projectType,
        }));
      }
    }
  }, [open, track, presetMessage, presetType]);

  const waText = `Olá Chelton! Sou ${form.name}${form.company ? ` da ${form.company}` : ""}.
Projeto: ${form.projectType || "—"}
Orçamento: ${form.budget || "—"}
Prazo: ${form.timeline || "—"}

${form.message}`;

  const waHref = whatsappHref(site.whatsapp, waText);
  const mailHref = `mailto:${site.email}?subject=${encodeURIComponent(
    `Novo projeto — ${form.name}`,
  )}&body=${encodeURIComponent(waText)}`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    addLead({ ...form, source: "site" });
    track("lead_created", form.projectType || "—");
    setSent(true);
  };

  const valid = form.name.trim() && /.+@.+\..+/.test(form.email);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-fg/40 p-4 backdrop-blur-md md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Começar uma conversa"
            className="grain relative my-auto w-full max-w-2xl overflow-hidden rounded-[14px] bg-bg text-fg shadow-2xl"
            initial={{ opacity: 0, y: 24, scale: 0.97, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              data-cursor="link"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border hairline transition-colors hover:bg-fg hover:text-bg"
            >
              <X size={16} />
            </button>

            <AnimatePresence mode="wait">
              {!sent ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  className="p-6 md:p-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: easeExpo }}
                >
                  <span className="eyebrow text-muted">Novo projeto</span>
                  <h2 className="display-md mt-3 text-[clamp(28px,4vw,44px)]">
                    Conta-me o que tens em mente.
                  </h2>

                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        ["name", "Nome *", "text"],
                        ["email", "Email *", "email"],
                        ["phone", "Telefone", "tel"],
                        ["company", "Empresa", "text"],
                      ] as const
                    ).map(([key, label, type]) => (
                      <label key={key} className="block">
                        <span className="eyebrow mb-2 block text-muted">{label}</span>
                        <input
                          type={type}
                          required={label.includes("*")}
                          value={form[key]}
                          onChange={(e) => set(key, e.target.value)}
                          className="w-full border-b hairline bg-transparent pb-2.5 text-[16px] outline-none transition-colors placeholder:text-muted/50 focus:border-fg"
                          placeholder={key === "email" ? "tu@exemplo.com" : ""}
                        />
                      </label>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-col gap-6">
                    <Chips label="Tipo de projeto" options={TYPES} value={form.projectType} onChange={(v) => set("projectType", v)} />
                    <Chips label="Orçamento" options={BUDGETS} value={form.budget} onChange={(v) => set("budget", v)} />
                    <Chips label="Prazo" options={TIMELINES} value={form.timeline} onChange={(v) => set("timeline", v)} />
                  </div>

                  <label className="mt-8 block">
                    <span className="eyebrow mb-2 block text-muted">Sobre o projeto</span>
                    <textarea
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                      rows={3}
                      placeholder="Em duas linhas, o que queres construir?"
                      className="w-full resize-y border-b hairline bg-transparent pb-2.5 text-[16px] leading-relaxed outline-none transition-colors placeholder:text-muted/50 focus:border-fg"
                    />
                  </label>

                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <motion.button
                      type="submit"
                      disabled={!valid}
                      data-cursor="cta"
                      whileHover={valid ? { scale: 1.02 } : undefined}
                      whileTap={valid ? { scale: 0.97 } : undefined}
                      transition={springs.snappy}
                      className="group inline-flex min-h-[52px] items-center gap-3 rounded-full bg-fg px-7 text-[15px] font-medium text-bg disabled:opacity-30"
                    >
                      Enviar
                      <ArrowRight size={17} strokeWidth={1.75} className="transition-transform duration-500 group-hover:translate-x-1" />
                    </motion.button>
                    <p className="text-[13px] text-muted">
                      Resposta habitual em 24h · {site.email}
                    </p>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="done"
                  className="p-6 md:p-10"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: easeExpo }}
                >
                  <motion.span
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-fg text-bg"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  >
                    <Check size={24} strokeWidth={2} />
                  </motion.span>

                  <h2 className="display-md mt-6 text-[clamp(28px,4vw,44px)]">
                    Recebido, {form.name.split(" ")[0]}.
                  </h2>
                  <p className="body-lg mt-4 max-w-[46ch] text-muted">
                    O teu pedido ficou registado. Queres acelerar? Continua a conversa por WhatsApp
                    ou email — já vai tudo preenchido.
                  </p>

                  <div className="mt-9 flex flex-wrap gap-3">
                    {hasWhatsapp(site.whatsapp) && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="cta"
                        onClick={() => track("link_click", "WhatsApp")}
                        className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-fg px-6 text-[15px] font-medium text-bg transition-transform hover:scale-[1.02] active:scale-95"
                      >
                        <MessageCircle size={17} strokeWidth={1.75} /> Continuar no WhatsApp
                      </a>
                    )}
                    <a
                      href={mailHref}
                      data-cursor="cta"
                      onClick={() => track("link_click", "Email")}
                      className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full border hairline px-6 text-[15px] font-medium transition-colors hover:bg-fg hover:text-bg"
                    >
                      <Mail size={17} strokeWidth={1.75} /> Enviar email
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      data-cursor="link"
                      className="inline-flex min-h-[52px] items-center px-2 text-[15px] text-muted transition-colors hover:text-fg"
                    >
                      Fechar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
