interface ScrollRevealSectionProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/** Section that fades and rises in as it scrolls into view (`.reveal`: CSS scroll-driven). */
export function ScrollRevealSection({ id, className, children }: ScrollRevealSectionProps) {
  return (
    <section id={id} className={className ? `reveal ${className}` : 'reveal'}>
      {children}
    </section>
  );
}
