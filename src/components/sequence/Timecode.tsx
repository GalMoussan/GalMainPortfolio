'use client';

import { useEffect, useRef } from 'react';
import type { Reel } from '@/lib/sequenceConfig';
import { createTimeline } from '@/lib/sequenceTimeline';

/** Registers a listener for the film's timeline position; returns the unsubscribe. */
export type TimelineSubscribe = (listener: (t: number) => void) => () => void;

/**
 * Film timecode under the logo: chapter number and name, then MM:SS:FF of the frame on screen.
 * Written straight to the DOM as the timeline moves, so scrolling never re-renders it.
 */
export function Timecode({ reel, subscribe }: { reel: Reel; subscribe: TimelineSubscribe }) {
  const { timecodeAt } = createTimeline(reel);
  const initial = timecodeAt(0);
  const chapterRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let shown = timecodeAt(0);
    return subscribe((t) => {
      const next = timecodeAt(t);
      if (next.chapter !== shown.chapter && chapterRef.current && titleRef.current) {
        chapterRef.current.textContent = next.chapter;
        titleRef.current.textContent = next.title;
      }
      if (next.timecode !== shown.timecode && timecodeRef.current) timecodeRef.current.textContent = next.timecode;
      shown = next;
    });
  }, [subscribe, timecodeAt]);

  return (
    <div aria-hidden="true" className="timecode">
      <span ref={chapterRef} className="text-[var(--amber)]">
        {initial.chapter}
      </span>
      <span ref={titleRef}>{initial.title}</span>
      <span className="timecode-rule" />
      <span ref={timecodeRef} className="tabular-nums text-[var(--linen-dim)]">
        {initial.timecode}
      </span>
    </div>
  );
}
