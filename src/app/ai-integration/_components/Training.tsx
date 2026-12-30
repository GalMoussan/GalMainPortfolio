import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { trainingOffers } from '../_content/training';
import { ui } from '../_content/ui';
import { CtaButton } from './CtaButton';
import { LiveStatus } from './LiveStatus';
import { PickMatch } from './PickMatch';

/** Coding-agent training: the workflow, the three formats and how to ask. */
export function Training({ locale }: { locale: Locale }) {
  const t = ui[locale].training;
  return (
    <FilmCard id="training" labelledBy="training-heading" side="left">
      <LiveStatus />
      <PickMatch pain="devs">
        <SectionHeading id="training-heading" subtitle={t.subtitle} scribble>
          {t.title}
        </SectionHeading>
        <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">{t.intro}</p>
        <ol className="m-0 mt-5 list-none space-y-4 p-0">
          {trainingOffers[locale].map((offer) => (
            <li key={offer.name} className="reveal border-t border-white/10 pt-4">
              <h3 className="display m-0 text-[19px] leading-tight">{offer.name}</h3>
              <p className="display m-0 mt-1 text-[14px] italic text-[var(--linen-dim)]">{offer.whoFor}</p>
              <ul className="m-0 mt-2 list-none p-0">
                {offer.points.map((point) => (
                  <li
                    key={point}
                    className="relative mb-1 ps-6 text-[13.5px] leading-[1.55] text-[var(--linen-dim)] before:absolute before:start-0 before:text-[var(--amber)] before:content-['—']"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="m-0 mt-5 text-[12.5px] leading-[1.6] text-[var(--linen-faint)]">{t.footnote}</p>
        <CtaButton source="training" intent="training" className="btn-link mt-5">
          {t.cta}
        </CtaButton>
      </PickMatch>
    </FilmCard>
  );
}
