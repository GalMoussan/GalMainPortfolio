'use client';

import { useEffect, useRef } from 'react';
import { useFilm } from '@/components/sequence/Film';
import { createTimeline } from '@/lib/sequenceTimeline';
import { statusBeats } from '../_content/status';
import { usePick } from '../_lib/pick';
import { statusAt } from '../_lib/status';

/**
 * "Live" line at the top of a card: what Gal is doing in the footage behind it right now. Written
 * straight to the DOM as the film moves (like the corner clock), so scrolling never re-renders it.
 */
export function LiveStatus() {
  const film = useFilm();
  const { pick } = usePick();
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!film) return;
    const timeline = createTimeline(film.reel);
    let shown: string | null = null;
    return film.subscribe((t) => {
      const text = statusAt(timeline, statusBeats, t, pick);
      if (text !== shown && textRef.current) textRef.current.textContent = text;
      shown = text;
    });
  }, [film, pick]);

  if (!film) return null;
  return (
    // Decorative and ever-changing: nothing for a screen reader to announce.
    <p aria-hidden="true" className="film-status">
      <span className="film-status-dot" />
      <span className="film-status-live">Live</span>
      <span ref={textRef}>{statusAt(createTimeline(film.reel), statusBeats, 0, null)}</span>
    </p>
  );
}
