'use client';

import { WHATSAPP_MESSAGES, openBookCall, openWhatsApp } from '../_lib/cta';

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

/** Call-to-action button, usable from server components. */
export function CtaButton({ source, intent = 'bookCall', className, children }: CtaButtonProps) {
  return (
    <button
      type="button"
      onClick={() => (intent === 'bookCall' ? openBookCall(source) : openWhatsApp(WHATSAPP_MESSAGES[intent], source))}
      className={className}
    >
      {children}
    </button>
  );
}
