import { track } from '@vercel/analytics';

/** International format without the `+`, as used by https://wa.me/<number>. */
export const WHATSAPP_NUMBER = '972558859702';

export function openWhatsApp(message: string, source: string) {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  track('cta_click', { source, method: 'whatsapp' });
}

