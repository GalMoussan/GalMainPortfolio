import Link from 'next/link';
import type { Reel } from '@/lib/sequenceConfig';
import { email } from '@/data/social-links';
import { RevealWords } from './RevealWords';

/**
 * The film's closing screen. From md up the copy sits bottom-right over the risen phoenix, mirroring
 * the hero. On phones it would cover the phoenix, so it is a solid section that scrolls in once the
 * shot has finished.
 */
export function ContactBlock({ reel }: { reel: Reel }) {
  /** Timeline position of the reel's last frame: held while the contact copy arrives. */
  const filmDone = reel.sequences[reel.sequences.length - 1].end;
  return (
    <section id="contact" aria-labelledby="contact-heading" className="film-contact">
      {/* The shot finishes as this marker reaches the top of the viewport (see FilmMarker). */}
      <div data-film-t={filmDone} aria-hidden="true" className="film-contact-done" />
      <div aria-hidden="true" className="film-contact-scrim" />
      <div className="reveal relative max-w-[420px] md:[text-shadow:0_1px_24px_rgba(20,21,29,0.55)] lg:max-w-[340px]">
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
      </div>
    </section>
  );
}
