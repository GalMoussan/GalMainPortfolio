import Image from 'next/image';
import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import { LiveStatus } from './LiveStatus';

/** Who builds it, and why a one-person shop works for this. */
export function AboutGal({ locale }: { locale: Locale }) {
  const t = ui[locale].about;
  return (
    <FilmCard id="about-gal" labelledBy="about-gal-heading" side="left">
      <LiveStatus />
      <div className="flex items-center gap-4">
        <Image
          src="/images/profile.jpeg"
          alt={t.imageAlt}
          width={72}
          height={72}
          sizes="72px"
          className="h-[72px] w-[72px] shrink-0 rounded-full object-cover grayscale"
        />
        <SectionHeading id="about-gal-heading" subtitle={t.subtitle} scribble>
          {t.title}
        </SectionHeading>
      </div>
      <ul className="m-0 mt-2 list-none space-y-4 p-0">
        {t.points.map((point) => (
          <li key={point.title} className="reveal">
            <h3 className="display m-0 text-[18px] leading-tight">{point.title}</h3>
            <p className="m-0 mt-1 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">{point.text}</p>
          </li>
        ))}
      </ul>
      <p className="eyebrow m-0 mt-5 border-t border-white/10 pt-4 !text-[var(--linen-faint)]">
        {t.footerLine}
      </p>
    </FilmCard>
  );
}
