import { FilmCard } from '@/components/sequence/FilmCard';
import { TechList } from '@/components/sequence/TechList';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import { LiveStatus } from './LiveStatus';
import { CtaButton } from './CtaButton';

const stack = ['TypeScript', 'React', 'Next.js', 'Node.js', 'Prisma', 'PostgreSQL'];

/** Development projects of any size, quoted after a free call. */
export function Development({ locale }: { locale: Locale }) {
  const t = ui[locale].development;
  return (
    <FilmCard id="development" labelledBy="development-heading" side="left">
      <LiveStatus />
      <SectionHeading id="development-heading" subtitle={t.subtitle} scribble>
        {t.title}
      </SectionHeading>
      <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">{t.text}</p>
      <TechList items={stack} />
      <CtaButton source="development" intent="development" className="btn-link mt-6">
        {t.cta}
      </CtaButton>
    </FilmCard>
  );
}
