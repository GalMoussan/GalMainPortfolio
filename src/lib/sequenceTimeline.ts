import { TIMECODE_FPS, type Reel, type SequenceDefinition } from './sequenceConfig';

export type Shot = SequenceDefinition & { offset: number };

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** How far through `shot` timeline position `p` is, 0 at its first frame to 1 at its last. */
function progressAt(shot: Shot, p: number): number {
  return clamp01((p - shot.start) / (shot.end - shot.start));
}

/** Fractional frame position within `shot` for timeline position `p`. */
function framePositionAt(shot: Shot, p: number): number {
  return progressAt(shot, p) * (shot.frameCount - 1);
}

/** Frame index within `shot` for timeline position `p`. */
function frameIndexAt(shot: Shot, p: number): number {
  return Math.round(framePositionAt(shot, p));
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export interface Timeline {
  /** Every shot's frames share one flat index space; `offset` is a shot's first global index. */
  shots: readonly Shot[];
  totalFrames: number;
  shotByName(name: string): Shot;
  shotIndexAt(p: number): number;
  /** How far through `shot` timeline position `p` is, 0 at its first frame to 1 at its last. */
  progressAt(shot: Shot, p: number): number;
  framePositionAt(shot: Shot, p: number): number;
  frameIndexAt(shot: Shot, p: number): number;
  /**
   * Chapter (1-based, one per shot) of the frame on screen at timeline position `p`, and its
   * timecode: the film's (MM:SS:FF, counting frames across all shots as one continuous film), or
   * the time of day (HH:MM) for a reel with a clock.
   */
  timecodeAt(p: number): { chapter: string; title: string; timecode: string };
}

const timelines = new WeakMap<Reel, Timeline>();

/** The reel's shots laid out on one frame index space, and lookups on it (one per reel object). */
export function createTimeline(reel: Reel): Timeline {
  const cached = timelines.get(reel);
  if (cached) return cached;

  const shots = reel.sequences.reduce<Shot[]>((list, seq) => {
    const prev = list[list.length - 1];
    list.push({ ...seq, offset: prev ? prev.offset + prev.frameCount : 0 });
    return list;
  }, []);
  const totalFrames = shots.reduce((n, shot) => n + shot.frameCount, 0);

  const shotByName = (name: string): Shot => {
    const shot = shots.find((s) => s.name === name);
    if (!shot) throw new Error(`Unknown sequence in reel ${reel.id}: ${name}`);
    return shot;
  };

  const shotIndexAt = (p: number): number => {
    const i = shots.findIndex((s) => p < s.end);
    return i === -1 ? shots.length - 1 : i;
  };

  const timecodeAt = (p: number) => {
    const index = shotIndexAt(p);
    const shot = shots[index];
    const chapter = { chapter: pad2(index + 1), title: reel.chapterTitles[shot.name] };
    if (reel.clock) {
      const from = reel.clock.starts[shot.name];
      const to = index + 1 < shots.length ? reel.clock.starts[shots[index + 1].name] : reel.clock.end;
      const minutes = Math.round(from + (to - from) * progressAt(shot, p));
      return { ...chapter, timecode: `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}` };
    }
    const frame = shot.offset + frameIndexAt(shot, p);
    const seconds = Math.floor(frame / TIMECODE_FPS);
    return { ...chapter, timecode: `${pad2(Math.floor(seconds / 60))}:${pad2(seconds % 60)}:${pad2(frame % TIMECODE_FPS)}` };
  };

  const timeline: Timeline = { shots, totalFrames, shotByName, shotIndexAt, progressAt, framePositionAt, frameIndexAt, timecodeAt };
  timelines.set(reel, timeline);
  return timeline;
}
