import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CUT_SCROLL_HALF, FRAME_SETS, HOME_REEL, RISE_START, SERVICES_REEL, frameUrl, type Reel } from '../sequenceConfig';
import { filmKeyframes, timelineAt } from '../filmScroll';
import { createTimeline } from '../sequenceTimeline';

const home = createTimeline(HOME_REEL);

describe('timecodeAt', () => {
  it('starts at chapter 01, frame zero', () => {
    expect(home.timecodeAt(0)).toEqual({ chapter: '01', title: 'Introduction', timecode: '00:00:00' });
  });

  it('switches chapter at the cut and keeps counting frames across shots', () => {
    // First frame of `sitting` is global frame 190: 7 s + 22 frames at 24 fps.
    expect(home.timecodeAt(0.25)).toEqual({ chapter: '02', title: 'The builder', timecode: '00:07:22' });
  });

  it('holds the last frame through the closing hold', () => {
    // 906 frames in total; the last is 905: 37 s + 17 frames.
    expect(home.totalFrames).toBe(906);
    expect(home.timecodeAt(HOME_REEL.timelineEnd)).toEqual({ chapter: '05', title: "What's next", timecode: '00:37:17' });
  });

  describe('with a clock', () => {
    const services = createTimeline(SERVICES_REEL);

    it('shows the time of day each shot starts at its cut', () => {
      expect(services.timecodeAt(0)).toEqual({ chapter: '01', title: 'The whiteboard', timecode: '09:00' });
      expect(services.timecodeAt(0.2)).toEqual({ chapter: '02', title: 'Pick your crew', timecode: '10:30' });
      expect(services.timecodeAt(0.8).timecode).toBe('22:00');
    });

    it('runs evenly through a shot towards the next one', () => {
      // Halfway through `plan`: halfway from 09:00 to 10:30.
      expect(services.timecodeAt(0.1).timecode).toBe('09:45');
      // Halfway through `spark`: halfway from 14:00 to 18:00.
      expect(services.timecodeAt(0.5).timecode).toBe('16:00');
    });

    it('stops at the end time through the closing hold', () => {
      expect(services.timecodeAt(1).timecode).toBe('23:30');
      expect(services.timecodeAt(SERVICES_REEL.timelineEnd).timecode).toBe('23:30');
    });
  });
});

describe('filmKeyframes / timelineAt', () => {
  const viewport = 1000;
  const end = 20000;
  const sittingBridge = HOME_REEL.bridges.find((b) => b.to === 'sitting')!;
  const keyframes = filmKeyframes(
    [
      { y: 12000, t: RISE_START },
      { y: 3000, cut: 'sitting' },
      { y: 8000, cut: 'fire' },
    ],
    end,
    viewport,
    HOME_REEL,
  );

  it('runs the film from the top of the page to the end of the film', () => {
    expect(timelineAt(keyframes, -50)).toBe(0);
    expect(timelineAt(keyframes, 0)).toBe(0);
    expect(timelineAt(keyframes, end)).toBe(HOME_REEL.timelineEnd);
    expect(timelineAt(keyframes, end + 500)).toBe(HOME_REEL.timelineEnd);
  });

  it('reaches each shot as its chapter title block meets the top of the viewport', () => {
    expect(timelineAt(keyframes, 3000)).toBeCloseTo(home.shotByName('sitting').start);
    expect(timelineAt(keyframes, 8000)).toBeCloseTo(home.shotByName('fire').start);
  });

  it('plays a dissolve across the scroll either side of its cut', () => {
    const half = CUT_SCROLL_HALF * viewport;
    expect(timelineAt(keyframes, 3000 - half)).toBeCloseTo(home.shotByName('sitting').start - sittingBridge.halfWidth);
    expect(timelineAt(keyframes, 3000 + half)).toBeCloseTo(home.shotByName('sitting').start + sittingBridge.halfWidth);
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
      HOME_REEL,
    );
    let prev = -Infinity;
    for (let y = 0; y <= end; y += 250) {
      const t = timelineAt(tangled, y);
      expect(t).toBeGreaterThanOrEqual(prev);
      prev = t;
    }
  });
});

describe('reels', () => {
  it('keeps the home frame URLs at the root of /public', () => {
    expect(frameUrl(HOME_REEL.frameBase, 'sequence-uhd', 'sunglasses', 0)).toBe('/sequence-uhd/sunglasses/frame_0001.webp');
    expect(frameUrl(HOME_REEL.frameBase, 'sequence-lo', 'fire', 192)).toBe('/sequence-lo/fire/frame_0193.webp');
  });

  it('gives another reel its own frame URLs and timeline', () => {
    const other: Reel = {
      id: 'services',
      frameBase: 'services',
      sequences: [
        { name: 'desk', frameCount: 100, start: 0, end: 0.5 },
        { name: 'sunglasses', frameCount: 50, start: 0.5, end: 1 },
      ],
      timelineEnd: 1.2,
      chapterTitles: { desk: 'Services', sunglasses: 'Contact' },
      chapterLabel: 'Chapter',
      priority: 'desk',
      bridges: [{ from: 'desk', to: 'sunglasses', halfWidth: 0.02, maxDarkness: 0.85 }],
    };
    const timeline = createTimeline(other);

    expect(frameUrl(other.frameBase, 'sequence', 'desk', 9)).toBe('/services/sequence/desk/frame_0010.webp');
    expect(timeline.shots.map((s) => s.offset)).toEqual([0, 100]);
    expect(timeline.totalFrames).toBe(150);
    // A shot name shared with the home reel resolves within this reel only.
    expect(timeline.shotByName('sunglasses').offset).toBe(100);
    expect(home.shotByName('sunglasses').offset).toBe(0);
    expect(timeline.timecodeAt(other.timelineEnd)).toEqual({ chapter: '02', title: 'Contact', timecode: '00:06:05' });
    expect(timelineAt(filmKeyframes([{ y: 500, cut: 'sunglasses' }], 1000, 100, other), 1000)).toBe(other.timelineEnd);
  });

  it.each([HOME_REEL, SERVICES_REEL])('has every frame of the $id reel on disk, in every tier', (reel) => {
    const roots = Array.from(new Set(Object.values(FRAME_SETS).flatMap((tiers) => tiers.map((tier) => tier.root))));
    for (const root of roots) {
      for (const { name, frameCount } of reel.sequences) {
        const dir = join(process.cwd(), 'public', reel.frameBase, root, name);
        const frames = readdirSync(dir).filter((file) => file.endsWith('.webp'));
        // As many frames as the reel says, numbered from frame_0001 up to its last.
        expect(frames, dir).toHaveLength(frameCount);
        expect(frames, dir).toContain(`frame_${String(frameCount).padStart(4, '0')}.webp`);
      }
    }
  });
});
