import { RevealWords } from '@/components/sequence/RevealWords';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import type { VerticalConfig } from '../_lib/verticals/types';
import { CtaButton } from './CtaButton';
import { PainPicker } from './PainPicker';

/**
 * Opening screen over the plan on the glass board: like the home hero, bottom-left, rising in once
 * the film is ready, with the "What's your mess?" picker that tunes the rest of the page.
 */
export function Hero({ config, locale }: { config: VerticalConfig; locale: Locale }) {
  const { lead, headline, subheadline } = config.hero;
  const t = ui[locale].hero;
  return (
    <section id="hero" aria-labelledby="hero-heading" className="film-hero">
      <div aria-hidden="true" className="film-hero-scrim" />
      <div className="relative max-w-[520px] [text-shadow:0_1px_24px_rgba(20,21,29,0.45)]">
        <p
          className="display load-in m-0 text-[clamp(18px,1.7vw,24px)] italic leading-[1.25] text-[rgba(243,236,225,0.9)]"
          style={{ '--d': 1 } as React.CSSProperties}
        >
          {lead}
        </p>
        <h1 id="hero-heading" className="display m-0 mt-2 text-[clamp(44px,5.4vw,84px)] leading-[0.95] tracking-[-0.03em]">
          <RevealWords text={headline.join(' ')} mode="load" breakAfter={headline[0].split(' ').length - 1} />
        </h1>
        <p
          className="load-in mt-4 text-[16px] leading-[1.6] text-[var(--linen-dim)]"
          style={{ '--d': 4 } as React.CSSProperties}
        >
          {subheadline}
        </p>
        <div className="load-in mt-5" style={{ '--d': 5 } as React.CSSProperties}>
          <PainPicker />
        </div>
        <div className="load-in mt-5 flex flex-wrap items-center gap-6" style={{ '--d': 6 } as React.CSSProperties}>
          <CtaButton source="hero" className="btn-primary">
            {t.cta}
          </CtaButton>
          <a href="#packages" className="btn-link">
            {t.seePricing}
          </a>
        </div>
      </div>
    </section>
  );
}
