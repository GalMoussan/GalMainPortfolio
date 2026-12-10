import Link from 'next/link';
import type { Reel } from '@/lib/sequenceConfig';
import { email } from '@/data/social-links';
import { FilmClosing } from './FilmClosing';
import { RevealWords } from './RevealWords';

/** The home film's closing screen, over the risen phoenix. */
export function ContactBlock({ reel }: { reel: Reel }) {
  return (
    <FilmClosing reel={reel} id="contact" labelledBy="contact-heading" className="max-w-[420px] lg:max-w-[340px]">
      <p className="eyebrow m-0">Contact</p>
      <p className="display m-0 mt-3 text-[20px] italic text-[var(--linen-dim)]">What&apos;s Next?</p>
      {/* One line: wrapping would push the block up over the glowing laptop in the final shot. */}
      <h2
        id="contact-heading"
        className="display m-0 mt-1 whitespace-nowrap text-[clamp(40px,3.9vw,56px)] leading-[1] tracking-[-0.03em]"
      >
        <RevealWords text="Get In Touch" />
      </h2>
      <p className="mb-0 mt-5 text-[16px] leading-[1.65] text-[var(--linen-dim)] md:text-[17px]">
        I&apos;m open to projects: AI agent systems, development work of any kind, and coding-agent training for teams.
        Have something in mind, or just want to say hi? My inbox is open and I reply quickly.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-6">
        <a href={`mailto:${email}`} className="btn-primary">
          Say Hello
        </a>
        <Link href="/ai-integration" className="btn-link">
          See services →
        </Link>
      </div>
    </FilmClosing>
  );
}
