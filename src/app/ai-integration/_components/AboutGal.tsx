import Image from 'next/image';
import { FilmCard } from '@/components/sequence/FilmCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LiveStatus } from './LiveStatus';
import { modernAiStack } from '../_content/about';

const points = [
  {
    title: 'Builder, not consultant.',
    text: "Fullstack developer for 5+ years, former tech lead on production systems, today Chief of AI & Development at a school. I don't subcontract: the person selling you the system builds it.",
  },
  { title: modernAiStack.title, text: modernAiStack.body },
  {
    title: 'I teach this.',
    text: "I've taught AI to kids, youth and teams. If I can explain agents to a 13-year-old, I can get your developers shipping with them.",
  },
  {
    title: 'Honest about fit.',
    text: "Some processes need a better spreadsheet, not an agent. I'd rather tell you on the free call than build something that doesn't work.",
  },
];

/** Who builds it, and why a one-person shop works for this. */
export function AboutGal() {
  return (
    <FilmCard id="about-gal" labelledBy="about-gal-heading" side="left">
      <LiveStatus />
      <div className="flex items-center gap-4">
        <Image
          src="/images/profile.jpeg"
          alt="Gal Moussan"
          width={72}
          height={72}
          sizes="72px"
          className="h-[72px] w-[72px] shrink-0 rounded-full object-cover grayscale"
        />
        <SectionHeading id="about-gal-heading" subtitle="Yes, it's just me" scribble>
          One person. No agency.
        </SectionHeading>
      </div>
      <ul className="m-0 mt-2 list-none space-y-4 p-0">
        {points.map((point) => (
          <li key={point.title} className="reveal">
            <h3 className="display m-0 text-[18px] leading-tight">{point.title}</h3>
            <p className="m-0 mt-1 text-[13.5px] leading-[1.55] text-[var(--linen-dim)]">{point.text}</p>
          </li>
        ))}
      </ul>
      <p className="eyebrow m-0 mt-5 border-t border-white/10 pt-4 !text-[var(--linen-faint)]">
        Israel · Remote · Hebrew &amp; English
      </p>
    </FilmCard>
  );
}
