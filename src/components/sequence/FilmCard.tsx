interface FilmCardProps {
  /** Section id for nav links and deep links. */
  id: string;
  /** Id of the card's heading, which names the section. */
  labelledBy: string;
  children: React.ReactNode;
}

/**
 * Content card scrolling over the film: in the right-hand negative space of each shot on large
 * screens, centred on smaller ones. Never scrolls internally, so the page always scrolls.
 */
export function FilmCard({ id, labelledBy, children }: FilmCardProps) {
  return (
    <div className="film-card-row">
      <section id={id} aria-labelledby={labelledBy} className="film-card reveal">
        {children}
      </section>
    </div>
  );
}
