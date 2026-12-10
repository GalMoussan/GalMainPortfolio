import type { Reel } from '@/lib/sequenceConfig';

interface FilmClosingProps {
  reel: Reel;
  id: string;
  /** Id of the closing heading, which names the section. */
  labelledBy: string;
  /** Width limits of the copy block. */
  className?: string;
  children: React.ReactNode;
}

/**
 * A film's closing screen. From md up the copy sits bottom-right over the reel's last frame,
 * mirroring the hero. On phones it would cover the shot, so it is a solid section that scrolls in
 * once the shot has finished.
 */
export function FilmClosing({ reel, id, labelledBy, className = '', children }: FilmClosingProps) {
  /** Timeline position of the reel's last frame: held while the closing copy arrives. */
  const filmDone = reel.sequences[reel.sequences.length - 1].end;
  return (
    <section id={id} aria-labelledby={labelledBy} className="film-contact">
      {/* The shot finishes as this marker reaches the top of the viewport (see FilmMarker). */}
      <div data-film-t={filmDone} aria-hidden="true" className="film-contact-done" />
      <div aria-hidden="true" className="film-contact-scrim" />
      <div className={`reveal relative md:[text-shadow:0_1px_24px_rgba(20,21,29,0.55)] ${className}`}>{children}</div>
    </section>
  );
}
