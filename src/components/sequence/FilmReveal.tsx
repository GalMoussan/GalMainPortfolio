interface FilmRevealProps {
  /** Timeline position on screen as the reveal's top reaches the top of the viewport. */
  from: number;
  /** Timeline position reached as the content after the reveal starts to come in. */
  to: number;
  /** Line held in the corner while the moment plays. */
  caption: string;
}

/**
 * A stretch with nothing over the film: the cards part and the moment from `from` to `to` plays on
 * its own, a screen and a half of scrolling, with one line in the corner.
 */
export function FilmReveal({ from, to, caption }: FilmRevealProps) {
  return (
    <div className="film-reveal">
      <div data-film-t={from} aria-hidden="true" className="film-reveal-start" />
      <div data-film-t={to} aria-hidden="true" className="film-reveal-end" />
      <p className="film-reveal-caption display">{caption}</p>
    </div>
  );
}
