'use client';

import { track } from '@vercel/analytics';
import { pains } from '../_content/pains';
import { usePick } from '../_lib/pick';

/** "What's your mess?": one tap tunes the rest of the page to the visitor's problem; tap again to clear. */
export function PainPicker() {
  const { pick, setPick } = usePick();
  return (
    <div role="group" aria-labelledby="pain-picker-label">
      <p id="pain-picker-label" className="eyebrow m-0 mb-3 !text-[var(--linen-dim)]">
        What&apos;s your mess?
        <span aria-live="polite" className="ml-2 normal-case tracking-normal text-[var(--amber)] [font-size:13px] [font-weight:500]">
          {pick ? 'Got it. Scroll on.' : ''}
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        {pains.map((pain) => {
          const picked = pick === pain.id;
          return (
            <button
              key={pain.id}
              type="button"
              aria-pressed={picked}
              onClick={() => {
                setPick(picked ? null : pain.id);
                if (!picked) track('pain_pick', { pain: pain.id });
              }}
              className={`pain-chip${picked ? ' is-picked' : ''}`}
            >
              {pain.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
