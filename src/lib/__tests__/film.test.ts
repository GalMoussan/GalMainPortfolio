import { describe, expect, it } from 'vitest';
import { CUT_BRIDGES, CUT_SCROLL_HALF, RISE_START, TIMELINE_END } from '../sequenceConfig';
import { filmKeyframes, timelineAt } from '../filmScroll';
import { shotByName, timecodeAt } from '../sequenceTimeline';

describe('timecodeAt', () => {
  it('starts at chapter 01, frame zero', () => {
    expect(timecodeAt(0)).toEqual({ chapter: '01', title: 'Introduction', timecode: '00:00:00' });
  });

  it('switches chapter at the cut and keeps counting frames across shots', () => {
    // First frame of `sitting` is global frame 190: 7 s + 22 frames at 24 fps.
    expect(timecodeAt(0.25)).toEqual({ chapter: '02', title: 'The builder', timecode: '00:07:22' });
  });

  it('holds the last frame through the closing hold', () => {
    // 906 frames in total; the last is 905: 37 s + 17 frames.
    expect(timecodeAt(TIMELINE_END)).toEqual({ chapter: '05', title: "What's next", timecode: '00:37:17' });
  });
});

describe('filmKeyframes / timelineAt', () => {
  const viewport = 1000;
  const end = 20000;
  const sittingBridge = CUT_BRIDGES.find((b) => b.to === 'sitting')!;
  const keyframes = filmKeyframes(
    [
      { y: 12000, t: RISE_START },
      { y: 3000, cut: 'sitting' },
      { y: 8000, cut: 'fire' },
    ],
    end,
    viewport,
  );

  it('runs the film from the top of the page to the end of the film', () => {
    expect(timelineAt(keyframes, -50)).toBe(0);
    expect(timelineAt(keyframes, 0)).toBe(0);
    expect(timelineAt(keyframes, end)).toBe(TIMELINE_END);
    expect(timelineAt(keyframes, end + 500)).toBe(TIMELINE_END);
  });

  it('reaches each shot as its chapter title block meets the top of the viewport', () => {
    expect(timelineAt(keyframes, 3000)).toBeCloseTo(shotByName('sitting').start);
    expect(timelineAt(keyframes, 8000)).toBeCloseTo(shotByName('fire').start);
  });

  it('plays a dissolve across the scroll either side of its cut', () => {
    const half = CUT_SCROLL_HALF * viewport;
    expect(timelineAt(keyframes, 3000 - half)).toBeCloseTo(shotByName('sitting').start - sittingBridge.halfWidth);
    expect(timelineAt(keyframes, 3000 + half)).toBeCloseTo(shotByName('sitting').start + sittingBridge.halfWidth);
  });

  it('pins in-shot moments to their markers whatever order they are listed in', () => {
    expect(timelineAt(keyframes, 12000)).toBeCloseTo(RISE_START);
  });

  it('only ever moves forward through the film', () => {
    // A marker below a later one (content reflowed past it) is skipped rather than reversing the film.
    const tangled = filmKeyframes(
      [
        { y: 5000, cut: 'fire' },
        { y: 6000, cut: 'sitting' },
      ],
      end,
      viewport,
    );
    let prev = -Infinity;
    for (let y = 0; y <= end; y += 250) {
      const t = timelineAt(tangled, y);
      expect(t).toBeGreaterThanOrEqual(prev);
      prev = t;
    }
  });
});
