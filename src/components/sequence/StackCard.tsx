import Link from 'next/link';
import { caseStudies } from '@/app/ai-integration/_content/case-studies';
import { modernAiStack } from '@/app/ai-integration/_content/about';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilmCard } from './FilmCard';

/** Top to bottom, mirroring the exploded laptop: screen, logic board, base. */
const layers = [
  { label: 'Orchestration', study: caseStudies['digital-creator-ai'] },
  { label: 'Agents', study: caseStudies.authorlex },
  { label: 'Retrieval', study: caseStudies['transcribe-god'] },
];

const infrastructure = ['Next.js', 'Node.js', 'TypeScript', 'Python', 'PostgreSQL', 'Prisma', 'Supabase', 'Firebase'];

/** AI orchestration and infrastructure callouts beside the floating hardware in the `explode` shot. */
export function StackCard() {
  return (
    <FilmCard id="stack" labelledBy="stack-heading">
      <SectionHeading id="stack-heading" subtitle={modernAiStack.title}>
        AI Orchestration
      </SectionHeading>
      <p className="m-0 text-[14px] leading-[1.6] text-[var(--linen-dim)]">
        {modernAiStack.body}{' '}
        <Link href="/ai-integration" className="prose-link">
          AI Integration Services →
        </Link>
      </p>

      <ol className="m-0 mt-5 list-none space-y-4 p-0">
        {layers.map(({ label, study }, i) => (
          <StackLayer key={label} order={i} label={label}>
            <h3 className="display m-0 mt-1 text-[18px] leading-tight">{study.title}</h3>
            <p className="m-0 mt-1 text-[13px] leading-[1.55] text-[var(--linen-dim)]">{study.solution}</p>
            <TechList items={study.tech} />
          </StackLayer>
        ))}
        <StackLayer order={layers.length} label="Infrastructure">
          <TechList items={infrastructure} />
        </StackLayer>
      </ol>
    </FilmCard>
  );
}

function StackLayer({ order, label, children }: { order: number; label: string; children: React.ReactNode }) {
  return (
    <li className="reveal border-l border-[rgba(243,236,225,0.14)] pl-4">
      <p className="eyebrow m-0">
        {String(order + 1).padStart(2, '0')} · {label}
      </p>
      {children}
    </li>
  );
}

function TechList({ items }: { items: readonly string[] }) {
  return (
    <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-[rgba(94,231,255,0.25)] px-2.5 py-0.5 text-[11.5px] text-[rgba(94,231,255,0.85)]">
          {item}
        </li>
      ))}
    </ul>
  );
}
