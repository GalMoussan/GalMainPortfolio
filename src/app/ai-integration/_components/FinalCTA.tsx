import { FilmClosing } from '@/components/sequence/FilmClosing';
import { RevealWords } from '@/components/sequence/RevealWords';
import { email } from '@/data/social-links';
import type { Reel } from '@/lib/sequenceConfig';
import { CtaButton } from './CtaButton';

/** The services film's closing screen: the last shot has him smiling at his phone, so the ask is to make it buzz. */
export function FinalCTA({ reel }: { reel: Reel }) {
  return (
    <FilmClosing reel={reel} id="contact" labelledBy="contact-heading" className="max-w-[460px]">
      <p className="eyebrow m-0">Let&apos;s talk</p>
      <p className="display m-0 mt-3 text-[20px] italic text-[var(--linen-dim)]">He&apos;s checking his phone.</p>
      <h2 id="contact-heading" className="display m-0 mt-1 text-[clamp(40px,3.9vw,56px)] leading-[1] tracking-[-0.03em]">
        <RevealWords text="Make it buzz." />
      </h2>
      <p className="mb-0 mt-5 text-[16px] leading-[1.65] text-[var(--linen-dim)] md:text-[17px]">
        A free 30-minute call. Tell me what&apos;s eating your week, and I&apos;ll tell you honestly what an agent can
        and can&apos;t do about it. I usually reply within a few hours.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-6">
        <CtaButton source="final_cta" className="btn-primary">
          Make it buzz →
        </CtaButton>
        <CtaButton source="final_cta" intent="chat" className="btn-link">
          WhatsApp me
        </CtaButton>
        <a href={`mailto:${email}`} className="btn-link">
          Or email me
        </a>
      </div>
    </FilmClosing>
  );
}
