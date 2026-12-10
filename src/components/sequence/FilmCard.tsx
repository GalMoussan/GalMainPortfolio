interface FilmCardProps {
  /** Section id for nav links and deep links. */
  id: string;
  /** Id of the card's heading, which names the section. */
  labelledBy: string;
  /** Side of the screen the card rides on from md up: whichever the shot leaves empty. */
  side?: 'left' | 'right';
  /** Wider card, for content that needs the room (an interactive demo). */
  wide?: boolean;
  children: React.ReactNode;
}

/**
 * Content card scrolling over the film: in the negative space of each shot on large screens,
 * centred on smaller ones. Never scrolls internally, so the page always scrolls.
 */
export function FilmCard({ id, labelledBy, side = 'right', wide = false, children }: FilmCardProps) {
  return (
    <div className={`film-card-row${side === 'left' ? ' is-left' : ''}`}>
      <section id={id} aria-labelledby={labelledBy} className={`film-card reveal${wide ? ' is-wide' : ''}`}>
        {children}
      </section>
    </div>
  );
}
