import { track } from '@vercel/analytics';

/** International format without the `+`, as used by https://wa.me/<number>. */
export const WHATSAPP_NUMBER = '972558859702';

/** "Book a free call": the free 30-minute call on Calendly. */
export const BOOKING_URL = 'https://calendly.com/galmoussan/30min';

export const WHATSAPP_MESSAGES = {
  chat: "Hi Gal, I'd like to talk about an AI agent for my business.",
  training: "Hi Gal, I'd like to hear about coding-agent training for my team.",
  development: "Hi Gal, I have a development project I'd like a quote for.",
} as const;

export function openWhatsApp(message: string, source: string) {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  track('cta_click', { source, method: 'whatsapp' });
}

export function openBookCall(source: string) {
  window.open(BOOKING_URL, '_blank');
  track('cta_click', { source, method: 'calendly' });
}
