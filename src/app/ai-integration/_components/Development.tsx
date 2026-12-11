import { FilmCard } from '@/components/sequence/FilmCard';
import { TechList } from '@/components/sequence/TechList';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';
import { CtaButton } from './CtaButton';

const stack = ['TypeScript', 'React', 'Next.js', 'Node.js', 'Prisma', 'PostgreSQL'];

/** Development projects of any size, quoted after a free call. */
export function Development() {
  return (
    <FilmCard id="development" labelledBy="development-heading" side="left">
      <LiveStatus />
      <SectionHeading id="development-heading" subtitle="Development" scribble>
        Not an agent problem? Still my problem.
      </SectionHeading>
      <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">
        Websites, web apps, internal tools, integrations, games, any size. A fixed quote after a free call, a build you
        can test every 48 hours, and code you own. Full Hebrew / RTL support when you need it.
      </p>
      <TechList items={stack} />
      <CtaButton source="development" intent="development" className="btn-link mt-6">
        Get a quote →
      </CtaButton>
    </FilmCard>
  );
}
