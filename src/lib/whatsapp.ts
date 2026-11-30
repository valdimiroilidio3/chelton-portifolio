/**
 * O número de WhatsApp é opcional no CMS (o seed traz um placeholder).
 * Só mostramos links para números que pareçam reais.
 */
export function hasWhatsapp(number: string) {
  return /^\+?\d{9,15}$/.test(number) && !/0{5,}/.test(number);
}

export function whatsappHref(number: string, text?: string) {
  const digits = number.replace(/\D/g, "");
  return text ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : `https://wa.me/${digits}`;
}
