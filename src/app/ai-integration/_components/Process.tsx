import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import { LiveStatus } from './LiveStatus';

/** The four steps from the first call to a system in production. */
export function Process({ locale }: { locale: Locale }) {
  const t = ui[locale].process;
  return (
    <FilmCard id="how-it-works" labelledBy="how-it-works-heading" side="left">
      <LiveStatus />
      <SectionHeading id="how-it-works-heading" subtitle={t.subtitle} scribble>
        {t.title}
      </SectionHeading>
      <ol className="m-0 list-none space-y-4 p-0">
        {t.steps.map((step, i) => (
          <li key={step.title} className="reveal border-s border-[rgba(243,236,225,0.14)] ps-4">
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
