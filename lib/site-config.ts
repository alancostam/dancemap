/**
 * Contatos e canais da marca. Ficam ocultos no site enquanto estiverem vazios
 * (nunca exibir "a confirmar").
 */
export const SITE_CONFIG = {
  /** E-mail de contato (privacidade, produtores). */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "dancemap@beatsnlights.com.br",
  /** Link do Canal do Dance Map no WhatsApp. */
  whatsappChannelUrl: process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL ?? null,
} as const;
