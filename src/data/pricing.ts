/**
 * Planos e preços (secção "(Investimento Acessível)").
 *
 * Conteúdo alinhado com o site em produção (cheltonmahoze.vercel.app).
 * Os preços-base estão em EUR; as restantes moedas são convertidas em tempo
 * real com as taxas indicativas abaixo — ajustar aqui quando necessário.
 */
export type CurrencyCode = "EUR" | "BRL" | "USD" | "MZN" | "GBP";

export interface Currency {
  code: CurrencyCode;
  /** Rótulo do seletor, ex.: "EUR (€)" */
  label: string;
  /** Taxa indicativa face ao EUR */
  rate: number;
  /** Locale usado para formatar o valor */
  locale: string;
}

export const currencies: Currency[] = [
  { code: "EUR", label: "EUR (€)", rate: 1, locale: "pt-PT" },
  { code: "BRL", label: "BRL (R$)", rate: 6.2, locale: "pt-BR" },
  { code: "USD", label: "USD ($)", rate: 1.1, locale: "en-US" },
  { code: "MZN", label: "MZN (MT)", rate: 64, locale: "pt-PT" },
  { code: "GBP", label: "GBP (£)", rate: 0.86, locale: "en-GB" },
];

export interface Plan {
  badge?: string;
  recommended?: boolean;
  title: string;
  description: string;
  /** Prefixo do preço, ex.: "a partir de" */
  priceLabel: string;
  /** Preço-base em EUR */
  priceEur: number;
  features: string[];
  cta: string;
}

export const pricing = {
  label: "Preços",
  right: "(Investimento Acessível)",
  title: "Planos transparentes para quem está a começar.",
  subtitle:
    "Preços acessíveis para jovens empreendedores. Escolha o teu plano e ajusta a moeda em tempo real.",
  currencyLabel: "Selecionar moeda:",
  plans: [
    {
      badge: "Início Rápido",
      title: "Starter / Landing Page",
      description:
        "Ideal para quem está a começar o seu negócio e precisa de uma presença online profissional e de alta conversão.",
      priceLabel: "a partir de",
      priceEur: 19.99,
      features: [
        "Landing Page de Alta Conversão",
        "Design 100% Responsivo (Mobile + Desktop)",
        "Botão direto de WhatsApp & Contacto",
        "SEO básico & Carregamento Ultrarrápido",
        "Entrega rápida (3 a 5 dias)",
      ],
      cta: "Começar Projeto",
    },
    {
      badge: "Mais Popular",
      recommended: true,
      title: "Website & UI Completo",
      description:
        "Para pequenos negócios e freelancers que querem um site multi-páginas e protótipo interativo impecável.",
      priceLabel: "médio de",
      priceEur: 149.99,
      features: [
        "Website Multi-Página (até 5 páginas)",
        "Design UI/UX Personalizado em Figma",
        "Animações suaves & Interatividade",
        "Formulário com Notificações Instantâneas",
        "Integração com Redes Sociais & Google",
        "Suporte técnico pós-lançamento",
      ],
      cta: "Escolher Pacote Pro",
    },
    {
      badge: "Chave-na-Mão",
      title: "Projeto Premium & Branding",
      description:
        "Solução completa chave-na-mão: UI/UX de alto nível, identidade visual, prototipagem avançada e CMS.",
      priceLabel: "pacote máximo",
      priceEur: 299.99,
      features: [
        "Design System & Identidade Visual Completa",
        "UI/UX Premium com Prototipagem Avançada",
        "Painel Admin / CMS para Gestão de Conteúdo",
        "Integração de Notificações Telegram/Email",
        "Otimização de Desempenho & Acessibilidade",
        "Consultoria de Estratégia de Marca",
      ],
      cta: "Obter Pacote Completo",
    },
  ] satisfies Plan[],
  notes: [
    "Orçamentos sem compromisso e totalmente ajustados ao teu projeto",
    "Pagamentos faseados disponíveis para quem está a começar",
  ],
} as const;

export function formatPrice(eur: number, currency: Currency) {
  const value = eur * currency.rate;
  try {
    return new Intl.NumberFormat(currency.locale, {
      style: "currency",
      currency: currency.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency.code} ${value.toFixed(2)}`;
  }
}
