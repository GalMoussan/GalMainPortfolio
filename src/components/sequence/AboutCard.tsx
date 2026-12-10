import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilmCard } from './FilmCard';

const skills = [
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'Prisma',
  'PostgreSQL',
  'Tailwind CSS',
  'Claude & OpenAI APIs',
  'Claude Code & coding agents',
  'Angular',
  'Playwright',
];

/** About, over the sofa side of the `sitting` shot. */
export function AboutCard() {
  return (
    <FilmCard id="about" labelledBy="about-heading">
      <SectionHeading id="about-heading" subtitle="About Me">
        About
      </SectionHeading>
      <div className="space-y-3 text-[15px] leading-[1.65] text-[var(--linen-dim)]">
        <p>
          Hello! I&apos;m Gal, a fullstack developer and AI integration specialist working remotely from Israel. Before
          tech, I served as an officer and company commander in the Israeli Air Force, where I learned to lead teams
          under pressure and make decisions that hold up.
        </p>
        <p>
          I&apos;ve worked across startups in Israel and Australia, on affiliate marketing platforms, CRM systems and QA
          automation. Today I&apos;m Deputy Director and Chief of AI &amp; Development at{' '}
          <a href="https://iasanorth.com" className="prose-link" target="_blank" rel="noreferrer">
            Yassa North
          </a>
          , where I build the school&apos;s website and internal tools and bring AI into how the school teaches and runs.
          I&apos;ve also taught AI courses for kids and youth at Shamir Institute of Technology.
        </p>
        <p>
          My daily workflow runs on coding agents. I plan with a spec agent, build with worker agents, and put every
          change through a reviewer before it ships. Teaching that way of working is now part of what I do.
        </p>
        <p>
          Outside of work: surfing, extreme sports and traveling. From 2020 to 2025 I volunteered with My Wave, teaching
          youth at risk how to surf.
        </p>
      </div>

      <p className="mt-5 text-[14px] text-[var(--linen-faint)]">Here are a few technologies I&apos;ve been working with recently:</p>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-2 gap-y-1 p-0 text-[13.5px] leading-[1.7] text-[var(--linen-dim)]">
        {skills.map((skill, i) => (
          <li key={skill}>
            {skill}
            {i < skills.length - 1 && (
              <span aria-hidden="true" className="ml-2 text-[var(--amber)]">
                ·
              </span>
            )}
          </li>
        ))}
      </ul>
    </FilmCard>
  );
}
