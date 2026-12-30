import { FilmClosing } from '@/components/sequence/FilmClosing';
import { RevealWords } from '@/components/sequence/RevealWords';
import { email } from '@/data/social-links';
import type { Reel } from '@/lib/sequenceConfig';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import { CtaButton } from './CtaButton';

/** The services film's closing screen: the last shot has him smiling at his phone, so the ask is to make it buzz. */
export function FinalCTA({ reel, locale }: { reel: Reel; locale: Locale }) {
  const t = ui[locale].finalCta;
  return (
    <FilmClosing reel={reel} id="contact" labelledBy="contact-heading" className="max-w-[460px]">
      <p className="eyebrow m-0">{t.eyebrow}</p>
      <p className="display m-0 mt-3 text-[20px] italic text-[var(--linen-dim)]">{t.line}</p>
      <h2 id="contact-heading" className="display m-0 mt-1 text-[clamp(40px,3.9vw,56px)] leading-[1] tracking-[-0.03em]">
        <RevealWords text={t.title} />
      </h2>
      <p className="mb-0 mt-5 text-[16px] leading-[1.65] text-[var(--linen-dim)] md:text-[17px]">{t.text}</p>
      <div className="mt-7 flex flex-wrap items-center gap-6">
        <CtaButton source="final_cta" className="btn-primary">
          {t.cta}
        </CtaButton>
        <a href={`mailto:${email}`} className="btn-link">
          {t.email}
        </a>
      </div>
    </FilmClosing>
  );
}
