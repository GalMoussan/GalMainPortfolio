import { RevealWords } from '@/components/sequence/RevealWords';
import type { VerticalConfig } from '../_lib/verticals/types';
import { CtaButton } from './CtaButton';

/** Opening screen over the plan on the glass board: like the home hero, bottom-left, rising in once the film is ready. */
export function Hero({ config }: { config: VerticalConfig }) {
  const { eyebrow, lead, headline, subheadline } = config.hero;
  return (
    <section id="hero" aria-labelledby="hero-heading" className="film-hero">
      <div aria-hidden="true" className="film-hero-scrim" />
      <div className="relative max-w-[520px] [text-shadow:0_1px_24px_rgba(20,21,29,0.45)]">
        <p className="eyebrow load-in mb-5 ml-[2px] !text-[12px]" style={{ '--d': 0 } as React.CSSProperties}>
          {eyebrow}
        </p>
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
          className="load-in mt-5 max-w-[460px] text-[16px] leading-[1.65] text-[var(--linen-dim)]"
          style={{ '--d': 4 } as React.CSSProperties}
        >
          {subheadline}
        </p>
        <div className="load-in mt-8 flex flex-wrap items-center gap-6" style={{ '--d': 5 } as React.CSSProperties}>
          <CtaButton source="hero" className="btn-primary">
            Book a free 30-min call
          </CtaButton>
          <a href="#packages" className="btn-link">
            See pricing ↓
          </a>
        </div>
        <p className="eyebrow load-in mb-0 mt-7 !text-[var(--linen-faint)]" style={{ '--d': 6 } as React.CSSProperties}>
          Fixed prices · You own the code · Live in 1–4 weeks
        </p>
      </div>
    </section>
  );
}
