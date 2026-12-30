'use client';

import { pains } from '../_content/pains';
import { WHATSAPP_MESSAGES, openBookCall, openWhatsApp } from '../_lib/cta';
import { usePick } from '../_lib/pick';

interface CtaButtonProps {
  /** Analytics source of the click. */
  source: string;
  /** `bookCall` opens the booking page; the others open WhatsApp with their own prefilled message. */
  intent?: 'bookCall' | keyof typeof WHATSAPP_MESSAGES;
  className?: string;
  children: React.ReactNode;
}

/** Call-to-action button, usable from server components. A pick in the hero rides along in a WhatsApp message. */
export function CtaButton({ source, intent = 'bookCall', className, children }: CtaButtonProps) {
  const { pick } = usePick();
  const note = pains.find((pain) => pain.id === pick)?.note;
  return (
    <button
      type="button"
      onClick={() => {
        if (intent === 'bookCall') {
          openBookCall(source);
          return;
        }
        openWhatsApp(note ? `${WHATSAPP_MESSAGES[intent]} ${note}` : WHATSAPP_MESSAGES[intent], source);
      }}
      className={className}
    >
      {children}
    </button>
  );
}
