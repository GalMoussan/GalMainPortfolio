import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';

const steps = [
  {
    title: 'Diagnostic',
    when: 'Free, 30 min',
    text: "We map your workflows and find the best place to start. If AI isn't the answer, I'll tell you. Some businesses I turn away.",
  },
  {
    title: 'Architecture',
    when: 'Included',
    text: 'You see the whole system before any code: which tools it touches, where AI decides, where a person approves.',
  },
  {
    title: 'Build',
    when: '1–4 weeks',
    text: 'Every 48 hours you get a working link to test. No month-long black box.',
  },
  {
    title: 'Launch & tune',
    when: '30–90 days included',
    text: 'We go live, watch it on real data and adjust. Monitoring and alerts tell you the moment something breaks.',
  },
];

/** The four steps from the first call to a system in production. */
export function Process() {
  return (
    <FilmCard id="how-it-works" labelledBy="how-it-works-heading" side="left">
      <LiveStatus />
      <SectionHeading id="how-it-works-heading" subtitle="How it works" scribble>
        Call → coffee → code → live
      </SectionHeading>
      <ol className="m-0 list-none space-y-4 p-0">
        {steps.map((step, i) => (
          <li key={step.title} className="reveal border-l border-[rgba(243,236,225,0.14)] pl-4">
            <p className="eyebrow m-0">
              {String(i + 1).padStart(2, '0')} · {step.when}
            </p>
            <h3 className="display m-0 mt-1 text-[19px] leading-tight">{step.title}</h3>
            <p className="m-0 mt-1 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">{step.text}</p>
          </li>
        ))}
      </ol>
    </FilmCard>
  );
}
