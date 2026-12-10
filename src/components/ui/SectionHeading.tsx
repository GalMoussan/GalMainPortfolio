import { RevealWords } from '@/components/sequence/RevealWords';

interface SectionHeadingProps {
  children: string;
  subtitle?: string;
  id?: string;
}

/** Serif title, its words rising into view, with the subtitle set above it as a small amber label. */
export function SectionHeading({ children, subtitle, id }: SectionHeadingProps) {
  return (
    <header className="section-heading">
      {subtitle ? <p className="section-heading-subtitle">{subtitle}</p> : null}
      <h2 id={id} className="section-heading-title">
        <RevealWords text={children} />
      </h2>
    </header>
  );
}
