import { RevealWords } from '@/components/sequence/RevealWords';

interface KineticHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  children: string;
  className?: string;
  id?: string;
}

/** Display heading whose words rise out of a mask as it scrolls into view (CSS scroll-driven). */
export function KineticHeading({ as: Tag = 'h2', children, className, id }: KineticHeadingProps) {
  return (
    <Tag id={id} className={className}>
      <RevealWords text={children} />
    </Tag>
  );
}
