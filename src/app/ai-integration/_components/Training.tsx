import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { trainingOffers } from '../_content/training';
import { CtaButton } from './CtaButton';
import { LiveStatus } from './LiveStatus';
import { PickMatch } from './PickMatch';

/** Coding-agent training: the workflow, the three formats and how to ask. */
export function Training() {
  return (
    <FilmCard id="training" labelledBy="training-heading" side="left">
      <LiveStatus />
      <PickMatch pain="devs">
        <SectionHeading id="training-heading" subtitle="Training" scribble>
          Learn to drive the robots
        </SectionHeading>
        <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">
          Most people use Claude Code like a smarter autocomplete. I teach the workflow that ships: a spec before code,
          agents with clear roles, a reviewer on every change and a quality gate before merge. On Claude Code, Codex,
          Cursor or whatever your team already pays for. No AI experience needed.
        </p>
        <ol className="m-0 mt-5 list-none space-y-4 p-0">
          {trainingOffers.map((offer) => (
            <li key={offer.name} className="reveal border-t border-white/10 pt-4">
              <h3 className="display m-0 text-[19px] leading-tight">{offer.name}</h3>
              <p className="display m-0 mt-1 text-[14px] italic text-[var(--linen-dim)]">{offer.whoFor}</p>
              <ul className="m-0 mt-2 list-none p-0">
                {offer.points.map((point) => (
                  <li
                    key={point}
                    className="relative mb-1 pl-6 text-[13.5px] leading-[1.55] text-[var(--linen-dim)] before:absolute before:left-0 before:text-[var(--amber)] before:content-['—']"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="m-0 mt-5 text-[12.5px] leading-[1.6] text-[var(--linen-faint)]">
          Prices on request. Not a developer? Business owners get a shorter session on what coding agents can and
          can&apos;t do for you.
        </p>
        <CtaButton source="training" intent="training" className="btn-link mt-5">
          Ask about training →
        </CtaButton>
      </PickMatch>
    </FilmCard>
  );
}
