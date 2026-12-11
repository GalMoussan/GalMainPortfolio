import type { Timeline } from '@/lib/sequenceTimeline';
import type { PainId } from '../_content/pains';
import type { StatusBeat } from '../_content/status';

/**
 * The status line for timeline position `p`: the last beat of the shot on screen that has started
 * (`beats` in order within each shot), told about `pain` when the beat has a version for it.
 */
export function statusAt(timeline: Timeline, beats: readonly StatusBeat[], p: number, pain: PainId | null): string {
  const shot = timeline.shots[timeline.shotIndexAt(p)];
  const progress = timeline.progressAt(shot, p);
  let current: StatusBeat | undefined;
  for (const beat of beats) {
    if (beat.shot === shot.name && beat.from <= progress) current = beat;
  }
  if (!current) return '';
  return (pain && current.byPain?.[pain]) || current.text;
}
