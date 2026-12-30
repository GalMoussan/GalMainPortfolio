import { FilmCard } from '@/components/sequence/FilmCard';
import { TechList } from '@/components/sequence/TechList';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { LiveStatus } from './LiveStatus';
import { caseStudies, caseStudyCopy } from '../_content/case-studies';
import { ui } from '../_content/ui';

/** Systems Gal has built: what each one solved, what was built and with what. */
export function Work({ slugs, locale }: { slugs: string[]; locale: Locale }) {
  const t = ui[locale].work;
  return (
    <FilmCard id="work" labelledBy="work-heading" side="left">
      <LiveStatus />
      <SectionHeading id="work-heading" subtitle={t.subtitle} scribble>
        {t.title}
      </SectionHeading>
      <ol className="m-0 list-none space-y-5 p-0">
        {slugs.map((slug) => {
          const study = caseStudies[slug];
          const { problem, solution } = caseStudyCopy[locale][slug];
          return (
            <li key={slug} className="reveal border-s border-[rgba(243,236,225,0.14)] ps-4">
              <h3 className="display m-0 text-[19px] leading-tight">{study.title}</h3>
              <p className="m-0 mt-2 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">
                <span className="text-[var(--amber)]">{t.problem}</span>
                {problem}
              </p>
              <p className="m-0 mt-1.5 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">
                <span className="text-[var(--amber)]">{t.built}</span>
                {solution}
              </p>
              <TechList items={study.tech} />
            </li>
          );
        })}
      </ol>
    </FilmCard>
  );
}
