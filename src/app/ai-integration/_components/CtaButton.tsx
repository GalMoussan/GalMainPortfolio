'use client';

import { pains } from '../_content/pains';
import { WHATSAPP_MESSAGES, openBookCall, openWhatsApp } from '../_lib/cta';
import { usePick } from '../_lib/pick';

interface CtaButtonProps {
  /** Analytics source of the click. */
  source: string;
  /**
   * `bookCall` opens Cal.com when configured, WhatsApp otherwise; the others open WhatsApp with
   * their own prefilled message.
   */
  intent?: keyof typeof WHATSAPP_MESSAGES;
  className?: string;
  children: React.ReactNode;
}

/** Call-to-action button, usable from server components. A pick in the hero rides along in the message. */
export function CtaButton({ source, intent = 'bookCall', className, children }: CtaButtonProps) {
  const { pick } = usePick();
  const note = pains.find((pain) => pain.id === pick)?.note;
  return (
    <button
      type="button"
      onClick={() => {
        const message = note ? `${WHATSAPP_MESSAGES[intent]} ${note}` : WHATSAPP_MESSAGES[intent];
        if (intent === 'bookCall') openBookCall(source, message);
        else openWhatsApp(message, source);
      }}
      className={className}
    >
      {children}
    </button>
  );
}
