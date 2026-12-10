import Link from 'next/link';
import { email } from '@/data/social-links';
import { RevealWords } from './RevealWords';

/** Step (in --d units of the load-in delay) of each hero line after the name. */
const lineDelay = (d: number) => ({ '--d': d }) as React.CSSProperties;

/** Opening screen: the copy sits bottom-left over the first shot and rises in once the film is ready. */
export function HeroBlock() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="film-hero">
      <div aria-hidden="true" className="film-hero-scrim" />
      {/* Narrow column: keeps the copy left of the subject's glasses and hands in the opening shot. */}
      <div className="relative max-w-[540px] [text-shadow:0_1px_24px_rgba(20,21,29,0.45)]">
        <p className="eyebrow load-in mb-5 ml-[2px] !text-[12px]" style={lineDelay(0)}>
          Hi, my name is
        </p>
        <h1 id="hero-heading" className="display m-0 text-[clamp(52px,7.5vw,112px)] leading-[0.95] tracking-[-0.03em]">
          <RevealWords text="Gal Moussan." mode="load" breakAfter={0} />
        </h1>
        <h2
          className="display load-in m-0 mt-4 text-[clamp(22px,2.4vw,30px)] italic leading-[1.2] text-[rgba(243,236,225,0.9)]"
          style={lineDelay(3)}
        >
          I build things for the web — and teach others to build with AI.
        </h2>
        <p
          className="load-in mt-5 max-w-[480px] text-[16px] leading-[1.65] text-[var(--linen-dim)] md:text-[17px]"
          style={lineDelay(4)}
        >
          I&apos;m a fullstack developer and AI integration specialist. I lead AI and development at{' '}
          <a href="https://iasanorth.com" className="prose-link" target="_blank" rel="noreferrer">
            Yassa North
          </a>
          , a school in northern Israel. Alongside that, I build AI agent systems for businesses, take on development
          projects, and train teams to work with Claude Code and other coding agents.
        </p>
        <div className="load-in mt-8 flex flex-wrap items-center gap-6" style={lineDelay(5)}>
          <a href={`mailto:${email}`} className="btn-primary">
            Get In Touch
          </a>
          <Link href="/ai-integration" className="btn-link">
            Work with me →
          </Link>
        </div>
      </div>
    </section>
  );
}
