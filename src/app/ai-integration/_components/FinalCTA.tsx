import { FilmClosing } from '@/components/sequence/FilmClosing';
import { RevealWords } from '@/components/sequence/RevealWords';
import { email } from '@/data/social-links';
import type { Reel } from '@/lib/sequenceConfig';
import { CtaButton } from './CtaButton';

/** The services film's closing screen, over the system running at night. */
export function FinalCTA({ reel }: { reel: Reel }) {
  return (
    <FilmClosing reel={reel} id="contact" labelledBy="contact-heading" className="max-w-[440px]">
      <p className="eyebrow m-0">Let&apos;s talk</p>
      <h2 id="contact-heading" className="display m-0 mt-3 text-[clamp(40px,3.9vw,56px)] leading-[1] tracking-[-0.03em]">
        <RevealWords text="Book a free call" />
      </h2>
      <p className="mb-0 mt-5 text-[16px] leading-[1.65] text-[var(--linen-dim)] md:text-[17px]">
        30 minutes, free. I&apos;ll tell you honestly what&apos;s possible, and what isn&apos;t. I usually reply within a
        few hours.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-6">
        <CtaButton source="final_cta" className="btn-primary">
          Book a free 30-min call
        </CtaButton>
        <a href={`mailto:${email}`} className="btn-link">
          Or email me →
        </a>
      </div>
    </FilmClosing>
  );
}
