import { FilmCard } from '@/components/sequence/FilmCard';
import { TechList } from '@/components/sequence/TechList';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';
import { caseStudies } from '../_content/case-studies';

/** Systems Gal has built: what each one solved, what was built and with what. */
export function Work({ slugs }: { slugs: string[] }) {
  return (
    <FilmCard id="work" labelledBy="work-heading" side="left">
      <LiveStatus />
      <SectionHeading id="work-heading" subtitle="Systems I've built" scribble>
        Things that work while I sleep
      </SectionHeading>
      <ol className="m-0 list-none space-y-5 p-0">
        {slugs.map((slug) => {
          const study = caseStudies[slug];
          return (
            <li key={slug} className="reveal border-l border-[rgba(243,236,225,0.14)] pl-4">
              <h3 className="display m-0 text-[19px] leading-tight">{study.title}</h3>
              <p className="m-0 mt-2 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">
                <span className="text-[var(--amber)]">Problem: </span>
                {study.problem}
              </p>
              <p className="m-0 mt-1.5 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">
                <span className="text-[var(--amber)]">Built: </span>
                {study.solution}
              </p>
              <TechList items={study.tech} />
            </li>
          );
        })}
      </ol>
    </FilmCard>
  );
}
