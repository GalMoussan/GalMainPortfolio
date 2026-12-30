'use client';

import { painCopy } from '../_content/pains';
import { ui, type UiCopy } from '../_content/ui';
import { openWhatsApp } from '../_lib/cta';
import { useLocale } from '../_lib/locale';
import { usePick } from '../_lib/pick';

interface CtaButtonProps {
  /** Analytics source of the click. */
  source: string;
  /** Which prefilled WhatsApp message the button sends, in the page's language. */
  intent?: keyof UiCopy['whatsapp'];
  className?: string;
  children: React.ReactNode;
}

/** WhatsApp call-to-action button, usable from server components. A pick in the hero rides along in the message. */
export function CtaButton({ source, intent = 'bookCall', className, children }: CtaButtonProps) {
  const { pick } = usePick();
  const locale = useLocale();
  const message = ui[locale].whatsapp[intent];
  const note = pick && painCopy[locale][pick].note;
  return (
    <button
      type="button"
      onClick={() => openWhatsApp(note ? `${message} ${note}` : message, source)}
      className={className}
    >
      {children}
    </button>
  );
}
