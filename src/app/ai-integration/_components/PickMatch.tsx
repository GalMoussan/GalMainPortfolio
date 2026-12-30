'use client';

import type { PainId } from '../_content/pains';
import { ui } from '../_content/ui';
import { useLocale } from '../_lib/locale';
import { usePick } from '../_lib/pick';

/**
 * Wraps the offer that fixes `pain` (if any): once the visitor picks that pain in the hero, it is
 * outlined and badged "Your fix". Outline and badge sit outside the layout, so nothing on the page moves.
 */
export function PickMatch({ pain, children }: { pain?: PainId; children: React.ReactNode }) {
  const { pick } = usePick();
  const locale = useLocale();
  const matched = pain !== undefined && pick === pain;
  return (
    <div className="pick-match" data-matched={matched ? '' : undefined}>
      {matched && <span className="pick-badge">{ui[locale].pickBadge}</span>}
      {children}
    </div>
  );
}
