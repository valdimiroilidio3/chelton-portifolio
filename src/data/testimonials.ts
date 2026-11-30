/**
 * Depoimentos (secção "Depoimentos" / "(Recomendações)").
 *
 * Conteúdo alinhado com o site em produção (cheltonmahoze.vercel.app).
 * O site em produção mostra "1 / 2" — o segundo depoimento não está acessível
 * a partir do HTML renderizado; acrescentá-lo aqui quando for conhecido.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
}

export const testimonialsLabel = {
  label: "Depoimentos",
  right: "(Recomendações)",
} as const;

export const testimonials: Testimonial[] = [
  {
    quote:
      "O Chelton transformou completamente a experiência do nosso produto. A sua visão de UI/UX aliada ao cuidado com animações criou um resultado excecional!",
    name: "Sofia Carvalho",
    role: "Head of Product · TechStudio",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
  },
];
