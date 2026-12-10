import { CUT_SCROLL_HALF, type Reel } from './sequenceConfig';
import { createTimeline } from './sequenceTimeline';

/** A scroll offset (px from the film's top) and the timeline position it shows. */
export interface FilmKeyframe {
  y: number;
  t: number;
}

/**
 * A point in the page flow pinned to the timeline: `t` shows once the marker's top reaches the
 * top of the viewport, i.e. at scroll offset `y`. A `cut` marker sits at a chapter title block and
 * spreads its shot's dissolve (if any) across CUT_SCROLL_HALF viewports either side.
 */
export type FilmMarker = { y: number } & ({ cut: string } | { t: number });

/**
 * Piecewise-linear scroll → timeline map through the page's markers. The film runs from 0 at the
 * top to the reel's timelineEnd at `end` (the last scroll offset inside the film); in between, each
 * chapter plays across however much content it holds. `cut` markers name shots of `reel`. Markers
 * out of order are skipped, so the map only ever moves forward.
 */
export function filmKeyframes(markers: readonly FilmMarker[], end: number, viewport: number, reel: Reel): FilmKeyframe[] {
  const { shotByName } = createTimeline(reel);
  const points: FilmKeyframe[] = [{ y: 0, t: 0 }];
  const push = (y: number, t: number) => {
    const prev = points[points.length - 1];
    if (y > prev.y && t > prev.t) points.push({ y, t });
  };

  for (const marker of [...markers].sort((a, b) => a.y - b.y)) {
    if ('t' in marker) {
      push(marker.y, marker.t);
      continue;
    }
    const start = shotByName(marker.cut).start;
    const bridge = reel.bridges.find((b) => b.to === marker.cut);
    if (!bridge) {
      push(marker.y, start);
      continue;
    }
    const half = CUT_SCROLL_HALF * viewport;
    push(marker.y - half, start - bridge.halfWidth);
    push(marker.y + half, start + bridge.halfWidth);
  }

  push(end, reel.timelineEnd);
  return points;
}

/** Timeline position at scroll offset `y` (clamped to the film). */
export function timelineAt(keyframes: readonly FilmKeyframe[], y: number): number {
  if (y <= keyframes[0].y) return keyframes[0].t;
  for (let i = 1; i < keyframes.length; i++) {
    const b = keyframes[i];
    if (y < b.y) {
      const a = keyframes[i - 1];
      return a.t + ((y - a.y) / (b.y - a.y)) * (b.t - a.t);
    }
  }
  return keyframes[keyframes.length - 1].t;
}
