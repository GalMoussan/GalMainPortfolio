'use client';

import { pains } from '../_content/pains';
import { WHATSAPP_MESSAGES, openWhatsApp } from '../_lib/cta';
import { usePick } from '../_lib/pick';

interface CtaButtonProps {
  /** Analytics source of the click. */
  source: string;
  /** Which prefilled WhatsApp message the button sends. */
  intent?: keyof typeof WHATSAPP_MESSAGES;
  className?: string;
  children: React.ReactNode;
}

/** WhatsApp call-to-action button, usable from server components. A pick in the hero rides along in the message. */
export function CtaButton({ source, intent = 'bookCall', className, children }: CtaButtonProps) {
  const { pick } = usePick();
  const note = pains.find((pain) => pain.id === pick)?.note;
  return (
    <button
      type="button"
      onClick={() => openWhatsApp(note ? `${WHATSAPP_MESSAGES[intent]} ${note}` : WHATSAPP_MESSAGES[intent], source)}
      className={className}
    >
      {children}
    </button>
  );
}
