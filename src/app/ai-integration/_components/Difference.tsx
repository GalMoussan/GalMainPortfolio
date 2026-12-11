import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';
import type { DemoScenario } from '../_lib/verticals/types';
import { BeforeAfterDemo } from './BeforeAfterDemo';

const comparisons = [
  { criterion: 'Tool', typical: 'Zapier / Make template', real: 'Custom autonomous agent' },
  { criterion: 'Decisions', typical: 'Rigid if/then rules', real: 'Reasons about context' },
  { criterion: 'Edge cases', typical: 'Breaks, needs a manual fix', real: 'Adapts and self-corrects' },
  {
    criterion: 'Example',
    typical: '"Form submitted → Slack message"',
    real: '"Read the lead, score it, draft a reply in your voice, schedule the follow-up, log why"',
  },
];

/** What an agent does that an automation can't: the interactive before/after, then side by side. */
export function Difference({ scenarios }: { scenarios: DemoScenario[] }) {
  return (
    <FilmCard id="difference" labelledBy="difference-heading" side="left" wide>
      <LiveStatus />
      <SectionHeading id="difference-heading" subtitle="The difference" scribble>
        Zapier could never
      </SectionHeading>
      <p className="m-0 mb-5 text-[14px] leading-[1.6] text-[var(--linen-dim)]">
        An automation follows the rules you wrote. An agent reads the situation, decides, and tells you why. Drag the
        handle to compare before and after.
      </p>
      <BeforeAfterDemo scenarios={scenarios} />

      <dl className="m-0 mt-6">
        <div className="hidden grid-cols-[96px_1fr_1fr] gap-4 pb-2 sm:grid">
          <span />
          <span className="eyebrow !text-[var(--linen-faint)]">Usually sold</span>
          <span className="eyebrow">What I build</span>
        </div>
        {comparisons.map((row) => (
          <div key={row.criterion} className="grid grid-cols-1 gap-1 border-t border-white/10 py-3 sm:grid-cols-[96px_1fr_1fr] sm:gap-4">
            <dt className="eyebrow pt-[3px]">{row.criterion}</dt>
            <dd className="m-0 text-[13.5px] leading-[1.5] text-[var(--linen-faint)] line-through decoration-[rgba(243,236,225,0.35)]">
              {row.typical}
            </dd>
            <dd className="m-0 text-[13.5px] leading-[1.5] text-[var(--linen)]">{row.real}</dd>
          </div>
        ))}
      </dl>
    </FilmCard>
  );
}
