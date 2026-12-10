import { Eye, EyeOff, GripVertical, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { uid } from "../storage";
import { useCms } from "../store";
import type { EducationItem, ExperienceItem, NavItem, Service } from "../types";
import {
  Badge,
  Btn,
  Card,
  ColorInput,
  Empty,
  Field,
  ImagePicker,
  Input,
  LineList,
  Select,
  TagInput,
  Textarea,
  Toggle,
} from "../ui";

function Head({ title, desc }: { title: string; desc?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-zinc-900">{title}</h1>
      {desc && <p className="text-[13px] text-zinc-500">{desc}</p>}
    </header>
  );
}

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="p-5 md:p-8">{children}</div>
);

/* ================================================================== */
/* Homepage                                                            */
/* ================================================================== */
export function HomepagePanel() {
  const { content, patchSite, saveProject } = useCms();
  const s = content.site;

  return (
    <Wrap>
      <Head title="Homepage" desc="Tudo o que aparece na página inicial." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Hero">
          <div className="flex flex-col gap-4">
            <Field label="Saudação">
              <Input value={s.hero.greeting} onChange={(e) => patchSite({ hero: { ...s.hero, greeting: e.target.value } })} />
            </Field>
            <Field label="Título" hint="Uma linha por campo — cada linha é uma linha do título gigante">
              <LineList
                values={s.hero.headline}
                onChange={(v) => patchSite({ hero: { ...s.hero, headline: v } })}
              />
            </Field>
            <Field label="Descrição">
              <Textarea value={s.hero.sub} onChange={(e) => patchSite({ hero: { ...s.hero, sub: e.target.value } })} />
            </Field>
            <Field label="Metadata">
              <Input value={s.hero.meta} onChange={(e) => patchSite({ hero: { ...s.hero, meta: e.target.value } })} />
            </Field>
            <ImagePicker
              label="Imagem de fundo"
              value={s.hero.image}
              onChange={(v) => patchSite({ hero: { ...s.hero, image: v } })}
            />
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card title="Intro editorial">
            <div className="flex flex-col gap-4">
              <Field label="Frase de abertura">
                <Textarea value={s.intro.statement} onChange={(e) => patchSite({ intro: { ...s.intro, statement: e.target.value } })} />
              </Field>
              <Field label="Etiqueta do trabalho">
                <Input value={s.intro.workLabel} onChange={(e) => patchSite({ intro: { ...s.intro, workLabel: e.target.value } })} />
              </Field>
              <Field label="Título do trabalho">
                <Input value={s.intro.workTitle} onChange={(e) => patchSite({ intro: { ...s.intro, workTitle: e.target.value } })} />
              </Field>
            </div>
          </Card>

          <Card title="Estatísticas" right={
            <Btn size="sm" onClick={() => patchSite({ stats: [...s.stats, { value: "", label: "" }] })}>
              <Plus size={13} /> Adicionar
            </Btn>
          }>
            <div className="flex flex-col gap-2">
              {s.stats.map((st, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={st.value}
                    onChange={(e) => patchSite({ stats: s.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })}
                    className="w-24"
                    placeholder="12"
                  />
                  <Input
                    value={st.label}
                    onChange={(e) => patchSite({ stats: s.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                    placeholder="Projetos"
                  />
                  <Btn variant="ghost" size="sm" aria-label="Remover" onClick={() => patchSite({ stats: s.stats.filter((_, j) => j !== i) })}>
                    <Trash2 size={13} />
                  </Btn>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Projetos em destaque" desc="Selecionados para a homepage.">
            <ul className="flex flex-col gap-1">
              {content.projects.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-zinc-50">
                  <label className="flex flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={p.featured}
                      onChange={(e) => saveProject({ ...p, featured: e.target.checked })}
                      className="h-4 w-4 accent-zinc-900"
                    />
                    <span className="text-[14px] text-zinc-800">{p.title}</span>
                  </label>
                  <Badge tone={p.status === "published" ? "green" : "amber"}>
                    {p.status === "published" ? "Publicado" : "Rascunho"}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Faixas animadas (marquee)">
          <div className="flex flex-col gap-4">
            <Field label="Faixa de competências">
              <LineList values={s.marquee.craft} onChange={(v) => patchSite({ marquee: { ...s.marquee, craft: v } })} />
            </Field>
            <Field label="Faixa do contacto">
              <LineList values={s.marquee.cta} onChange={(v) => patchSite({ marquee: { ...s.marquee, cta: v } })} />
            </Field>
          </div>
        </Card>
        <Card title="Contacto">
          <div className="flex flex-col gap-4">
            <Field label="Título" hint="Duas linhas">
              <LineList values={s.contact.headline} onChange={(v) => patchSite({ contact: { ...s.contact, headline: v } })} />
            </Field>
            <Field label="Texto">
              <Textarea value={s.contact.text} onChange={(e) => patchSite({ contact: { ...s.contact, text: e.target.value } })} />
            </Field>
            <Field label="Texto do botão">
              <Input value={s.contact.cta} onChange={(e) => patchSite({ contact: { ...s.contact, cta: e.target.value } })} />
            </Field>
          </div>
        </Card>
      </div>
    </Wrap>
  );
}

/* ================================================================== */
/* Navegação                                                           */
/* ================================================================== */
export function NavigationPanel() {
  const { content, patchSite } = useCms();
  const s = content.site;
  const [drag, setDrag] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= s.nav.length || from === to) return;
    const next = [...s.nav];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    patchSite({ nav: next });
  };
  const set = (i: number, patch: Partial<NavItem>) =>
    patchSite({ nav: s.nav.map((n, j) => (j === i ? { ...n, ...patch } : n)) });

  return (
    <Wrap>
      <Head title="Navegação" desc="Ordem, nomes e visibilidade dos links." />
      <Card
        title="Menu principal"
        right={
          <Btn size="sm" onClick={() => patchSite({ nav: [...s.nav, { id: uid(), label: "Novo", target: "work", visible: true }] })}>
            <Plus size={13} /> Link
          </Btn>
        }
      >
        <ul className="flex flex-col gap-2">
          {s.nav.map((n, i) => (
            <motion.li
              key={n.id}
              layout
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (drag !== null) move(drag, i);
                setDrag(null);
              }}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white p-2"
            >
              <GripVertical size={15} className="cursor-grab text-zinc-300" />
              <Input value={n.label} onChange={(e) => set(i, { label: e.target.value })} className="flex-1" />
              <Select
                value={n.target}
                onChange={(v) => set(i, { target: v })}
                className="w-40"
                options={[
                  { value: "work", label: "Trabalho" },
                  { value: "about", label: "Sobre" },
                  { value: "contact", label: "Contacto" },
                ]}
              />
              <Btn variant="ghost" size="sm" aria-label="Visibilidade" onClick={() => set(i, { visible: !n.visible })}>
                {n.visible ? <Eye size={15} /> : <EyeOff size={15} className="text-zinc-400" />}
              </Btn>
              <Btn variant="ghost" size="sm" aria-label="Remover" onClick={() => patchSite({ nav: s.nav.filter((_, j) => j !== i) })}>
                <Trash2 size={14} />
              </Btn>
            </motion.li>
          ))}
        </ul>
      </Card>
    </Wrap>
  );
}

/* ================================================================== */
/* Sobre + skills                                                      */
/* ================================================================== */
export function AboutPanel() {
  const { content, patchSite } = useCms();
  const s = content.site;

  return (
    <Wrap>
      <Head title="Sobre mim" desc="Apresentação, biografia e competências." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Identidade">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome">
                <Input value={s.name} onChange={(e) => patchSite({ name: e.target.value })} />
              </Field>
              <Field label="Cargo">
                <Input value={s.role} onChange={(e) => patchSite({ role: e.target.value })} />
              </Field>
              <Field label="Nacionalidade">
                <Input value={s.nationality} onChange={(e) => patchSite({ nationality: e.target.value })} />
              </Field>
              <Field label="Localização">
                <Input value={s.base} onChange={(e) => patchSite({ base: e.target.value })} />
              </Field>
              <Field label="Rota">
                <Input value={s.route} onChange={(e) => patchSite({ route: e.target.value })} />
              </Field>
              <Field label="Coordenadas">
                <Input value={s.coordinates} onChange={(e) => patchSite({ coordinates: e.target.value })} />
              </Field>
            </div>
            <ImagePicker
              label="Fotografia"
              ratio="1 / 1"
              value={s.photo}
              onChange={(v) => patchSite({ photo: v })}
            />
          </div>
        </Card>

        <Card title="Texto de apresentação">
          <div className="flex flex-col gap-4">
            <Field label="Título" hint="Duas linhas">
              <LineList values={s.about.headline} onChange={(v) => patchSite({ about: { ...s.about, headline: v } })} />
            </Field>
            <Field label="Declaração principal">
              <Textarea
                value={s.about.statement}
                onChange={(e) => patchSite({ about: { ...s.about, statement: e.target.value } })}
                className="min-h-[140px]"
              />
            </Field>
            <Field label="Nota complementar">
              <Textarea value={s.about.note} onChange={(e) => patchSite({ about: { ...s.about, note: e.target.value } })} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Competências">
          <Field label="Prática">
            <TagInput values={s.skills.practice} onChange={(v) => patchSite({ skills: { ...s.skills, practice: v } })} />
          </Field>
          <div className="mt-4">
            <Field label="Ferramentas">
              <TagInput values={s.skills.tools} onChange={(v) => patchSite({ skills: { ...s.skills, tools: v } })} />
            </Field>
          </div>
        </Card>

        <Card title="Princípios" desc="Os três blocos da secção de filosofia.">
          <div className="flex flex-col gap-5">
            {s.principles.map((p, i) => (
              <div key={i} className="rounded-lg border border-zinc-200 p-3">
                <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
                  <Field label="Nº">
                    <Input
                      value={p.index}
                      onChange={(e) => patchSite({ principles: s.principles.map((x, j) => (j === i ? { ...x, index: e.target.value } : x)) })}
                    />
                  </Field>
                  <Field label="Título">
                    <Input
                      value={p.title}
                      onChange={(e) => patchSite({ principles: s.principles.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })}
                    />
                  </Field>
                </div>
                <div className="mt-3 flex flex-col gap-3">
                  <Input
                    value={p.text}
                    onChange={(e) => patchSite({ principles: s.principles.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })}
                    placeholder="Frase curta"
                  />
                  <Textarea
                    value={p.detail}
                    onChange={(e) => patchSite({ principles: s.principles.map((x, j) => (j === i ? { ...x, detail: e.target.value } : x)) })}
                    placeholder="Detalhe"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card title="Processo" desc="Os passos do acordeão “Como trabalho”.">
          <div className="grid gap-4 md:grid-cols-2">
            {s.process.steps.map((st, i) => (
              <div key={i} className="rounded-lg border border-zinc-200 p-3">
                <div className="flex gap-2">
                  <Input
                    value={st.index}
                    onChange={(e) => patchSite({ process: { ...s.process, steps: s.process.steps.map((x, j) => (j === i ? { ...x, index: e.target.value } : x)) } })}
                    className="w-20"
                  />
                  <Input
                    value={st.title}
                    onChange={(e) => patchSite({ process: { ...s.process, steps: s.process.steps.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) } })}
                  />
                </div>
                <Textarea
                  value={st.text}
                  onChange={(e) => patchSite({ process: { ...s.process, steps: s.process.steps.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) } })}
                  className="mt-2"
                />
                <div className="mt-2">
                  <TagInput
                    values={st.tags}
                    onChange={(v) => patchSite({ process: { ...s.process, steps: s.process.steps.map((x, j) => (j === i ? { ...x, tags: v } : x)) } })}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Wrap>
  );
}

/* ================================================================== */
/* Serviços                                                            */
/* ================================================================== */
export function ServicesPanel() {
  const { content, update } = useCms();
  const list = [...content.services].sort((a, b) => a.order - b.order);
  const set = (id: string, patch: Partial<Service>) =>
    update({ services: content.services.map((x) => (x.id === id ? { ...x, ...patch } : x)) });

  return (
    <Wrap>
      <Head title="Serviços" desc="O que ofereces e por que preço." />
      <div className="mb-4 flex justify-end">
        <Btn
          variant="primary"
          onClick={() =>
            update({
              services: [
                ...content.services,
                { id: uid(), name: "Novo serviço", description: "", icon: "Layers", price: "", order: content.services.length, visible: true },
              ],
            })
          }
        >
          <Plus size={15} /> Novo serviço
        </Btn>
      </div>
      {list.length === 0 ? (
        <Empty title="Sem serviços" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((sv) => (
            <Card
              key={sv.id}
              title={sv.name || "Sem nome"}
              right={
                <div className="flex gap-1">
                  <Btn variant="ghost" size="sm" aria-label="Visibilidade" onClick={() => set(sv.id, { visible: !sv.visible })}>
                    {sv.visible ? <Eye size={15} /> : <EyeOff size={15} className="text-zinc-400" />}
                  </Btn>
                  <Btn
                    variant="ghost"
                    size="sm"
                    aria-label="Remover"
                    onClick={() => update({ services: content.services.filter((x) => x.id !== sv.id) })}
                  >
                    <Trash2 size={14} />
                  </Btn>
                </div>
              }
            >
              <div className="flex flex-col gap-3">
                <Field label="Nome">
                  <Input value={sv.name} onChange={(e) => set(sv.id, { name: e.target.value })} />
                </Field>
                <Field label="Descrição">
                  <Textarea value={sv.description} onChange={(e) => set(sv.id, { description: e.target.value })} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Preço inicial">
                    <Input value={sv.price} onChange={(e) => set(sv.id, { price: e.target.value })} placeholder="desde 900 €" />
                  </Field>
                  <Field label="Ordem">
                    <Input type="number" value={sv.order} onChange={(e) => set(sv.id, { order: Number(e.target.value) })} />
                  </Field>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Wrap>
  );
}

/* ================================================================== */
/* Experiência                                                         */
/* ================================================================== */
export function ExperiencePanel() {
  const { content, update } = useCms();
  const setExp = (id: string, patch: Partial<ExperienceItem>) =>
    update({ experience: content.experience.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const setEdu = (id: string, patch: Partial<EducationItem>) =>
    update({ education: content.education.map((x) => (x.id === id ? { ...x, ...patch } : x)) });

  return (
    <Wrap>
      <Head title="Experiência" desc="Percurso profissional e formação." />
      <Card
        title="Experiência"
        right={
          <Btn
            size="sm"
            onClick={() =>
              update({
                experience: [
                  { id: uid(), year: String(new Date().getFullYear()), role: "", company: "", description: "", current: false },
                  ...content.experience,
                ],
              })
            }
          >
            <Plus size={13} /> Adicionar
          </Btn>
        }
      >
        <div className="flex flex-col gap-3">
          {content.experience.map((x) => (
            <div key={x.id} className="rounded-lg border border-zinc-200 p-3">
              <div className="grid gap-3 sm:grid-cols-[100px_1fr_1fr_auto]">
                <Input value={x.year} onChange={(e) => setExp(x.id, { year: e.target.value })} placeholder="2026" />
                <Input value={x.role} onChange={(e) => setExp(x.id, { role: e.target.value })} placeholder="Função" />
                <Input value={x.company} onChange={(e) => setExp(x.id, { company: e.target.value })} placeholder="Empresa" />
                <Btn variant="ghost" size="sm" aria-label="Remover" onClick={() => update({ experience: content.experience.filter((e) => e.id !== x.id) })}>
                  <Trash2 size={14} />
                </Btn>
              </div>
              <Textarea value={x.description} onChange={(e) => setExp(x.id, { description: e.target.value })} className="mt-2" placeholder="Descrição" />
              <Toggle checked={x.current} onChange={(v) => setExp(x.id, { current: v })} label="Posição atual" />
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4">
        <Card
          title="Formação"
          right={
            <Btn size="sm" onClick={() => update({ education: [...content.education, { id: uid(), year: "", title: "", place: "" }] })}>
              <Plus size={13} /> Adicionar
            </Btn>
          }
        >
          <div className="flex flex-col gap-2">
            {content.education.map((x) => (
              <div key={x.id} className="grid gap-2 sm:grid-cols-[100px_1fr_1fr_auto]">
                <Input value={x.year} onChange={(e) => setEdu(x.id, { year: e.target.value })} placeholder="2024" />
                <Input value={x.title} onChange={(e) => setEdu(x.id, { title: e.target.value })} placeholder="Curso" />
                <Input value={x.place} onChange={(e) => setEdu(x.id, { place: e.target.value })} placeholder="Instituição" />
                <Btn variant="ghost" size="sm" aria-label="Remover" onClick={() => update({ education: content.education.filter((e) => e.id !== x.id) })}>
                  <Trash2 size={14} />
                </Btn>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Wrap>
  );
}

/* ================================================================== */
/* SEO                                                                 */
/* ================================================================== */
export function SeoPanel() {
  const { content, update } = useCms();
  const page = content.seo[0];
  const set = (patch: Partial<typeof page>) => update({ seo: [{ ...page, ...patch }, ...content.seo.slice(1)] });

  return (
    <Wrap>
      <Head title="SEO" desc="Como o site aparece na pesquisa e nas partilhas." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Meta dados">
          <div className="flex flex-col gap-4">
            <Field label="Meta title" hint={`${page.title.length}/60 caracteres`}>
              <Input value={page.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Meta description" hint={`${page.description.length}/160 caracteres`}>
              <Textarea value={page.description} onChange={(e) => set({ description: e.target.value })} />
            </Field>
            <Field label="Palavras-chave">
              <Input value={page.keywords} onChange={(e) => set({ keywords: e.target.value })} />
            </Field>
            <ImagePicker label="Imagem Open Graph" value={page.ogImage} onChange={(v) => set({ ogImage: v })} />
          </div>
        </Card>

        <Card title="Pré-visualização" desc="Aproximação ao resultado na pesquisa Google.">
          <div className="rounded-lg border border-zinc-200 p-4">
            <p className="text-[12px] text-zinc-500">cheltonmahoze.com</p>
            <p className="mt-1 text-[18px] leading-snug text-[#1a0dab]">
              {page.title || "Sem título"}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-zinc-600">
              {page.description || "Sem descrição."}
            </p>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200">
            <div className="aspect-[1200/630] bg-zinc-100">
              {page.ogImage && <img src={page.ogImage} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="p-3">
              <p className="text-[11px] uppercase tracking-wide text-zinc-400">Partilha social</p>
              <p className="truncate text-[14px] font-medium text-zinc-900">{page.title}</p>
            </div>
          </div>
        </Card>
      </div>
    </Wrap>
  );
}

/* ================================================================== */
/* Design system                                                       */
/* ================================================================== */
export function DesignPanel() {
  const { content, update } = useCms();
  const d = content.design;
  const set = (patch: Partial<typeof d>) => update({ design: { ...d, ...patch } });

  return (
    <Wrap>
      <Head title="Design system" desc="Cores, formas e movimento — aplicados ao site em tempo real." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Cores" className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <ColorInput label="Fundo" value={d.bg} onChange={(v) => set({ bg: v })} />
            <ColorInput label="Texto" value={d.fg} onChange={(v) => set({ fg: v })} />
            <ColorInput label="Secundário" value={d.muted} onChange={(v) => set({ muted: v })} />
            <ColorInput label="Acento" value={d.accent} onChange={(v) => set({ accent: v })} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { name: "Céu", bg: "#E3F0FC", fg: "#111111", muted: "#777777", accent: "#1F3BFF" },
              { name: "Papel", bg: "#F5F5F2", fg: "#111111", muted: "#777777", accent: "#1F3BFF" },
              { name: "Neve", bg: "#FFFFFF", fg: "#0A0A0A", muted: "#737373", accent: "#000000" },
              { name: "Areia", bg: "#EFE9E1", fg: "#1A1614", muted: "#7A6F66", accent: "#C2410C" },
              { name: "Noite", bg: "#0E0E0E", fg: "#F5F5F2", muted: "#8A8A8A", accent: "#C6F24E" },
            ].map((p) => (
              <Btn key={p.name} size="sm" onClick={() => set(p)}>
                <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: p.accent }} />
                {p.name}
              </Btn>
            ))}
          </div>
        </Card>

        <Card title="Forma">
          <Field label={`Raio dos cantos — ${d.radius}px`}>
            <input
              type="range"
              min={0}
              max={24}
              value={d.radius}
              onChange={(e) => set({ radius: Number(e.target.value) })}
              className="w-full accent-zinc-900"
            />
          </Field>
          <div className="mt-4 flex gap-2">
            {[0, 4, 8, 16].map((r) => (
              <Btn key={r} size="sm" variant={d.radius === r ? "primary" : "default"} onClick={() => set({ radius: r })}>
                {r}px
              </Btn>
            ))}
          </div>
        </Card>

        <Card title="Tipografia" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Fonte dos títulos">
              <Select
                value={d.fontHeading}
                onChange={(v) => set({ fontHeading: v })}
                options={[
                  { value: "Geist", label: "Geist" },
                  { value: "system-ui", label: "System UI" },
                  { value: "Georgia", label: "Georgia (serif)" },
                ]}
              />
            </Field>
            <Field label="Fonte do corpo">
              <Select
                value={d.fontBody}
                onChange={(v) => set({ fontBody: v })}
                options={[
                  { value: "Geist", label: "Geist" },
                  { value: "system-ui", label: "System UI" },
                  { value: "Georgia", label: "Georgia (serif)" },
                ]}
              />
            </Field>
          </div>
          <div className="mt-4 rounded-lg border border-zinc-200 p-4" style={{ background: d.bg, color: d.fg }}>
            <p style={{ fontFamily: d.fontHeading, fontWeight: 500, fontSize: 30, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Curioso por natureza.
            </p>
            <p style={{ fontFamily: d.fontBody, color: d.muted, marginTop: 8, fontSize: 14 }}>
              Intencional por design — pré-visualização ao vivo dos tokens.
            </p>
            <span
              className="mt-4 inline-block px-4 py-2 text-[13px] font-medium"
              style={{ background: d.accent, color: d.bg, borderRadius: d.radius }}
            >
              Começar uma conversa
            </span>
          </div>
        </Card>

        <Card title="Movimento">
          <Toggle checked={d.animations} onChange={(v) => set({ animations: v })} label="Animações" hint="Desligar torna o site estático" />
          <Toggle checked={d.pageTransitions} onChange={(v) => set({ pageTransitions: v })} label="Transições de página" />
          <Toggle checked={d.cursorEffects} onChange={(v) => set({ cursorEffects: v })} label="Cursor personalizado" />
          <Toggle checked={d.grain} onChange={(v) => set({ grain: v })} label="Grão de filme" />
        </Card>
      </div>
    </Wrap>
  );
}
