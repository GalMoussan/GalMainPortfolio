/**
 * Frame sequences for the home page film.
 *
 * Frames live in /public/sequence/<name>/frame_0001.webp … and were exported from
 * the source videos at 24fps, 1600px wide (1600×900). Frame counts are the exact
 * number of files in each folder: update them whenever a sequence is re-exported
 * (and rebuild the low tier with scripts/sequence/make-lo-frames.sh).
 *
 * Positions are in timeline units. The page's content decides how much scrolling each
 * unit takes (see src/lib/filmScroll.ts): each cut sits at its chapter title.
 */
export type SequenceName = 'sunglasses' | 'sitting' | 'zoom' | 'explode' | 'fire';

export interface SequenceDefinition {
  name: SequenceName;
  frameCount: number;
  /** Timeline position of the first frame. */
  start: number;
  /** Timeline position of the last frame. */
  end: number;
}

export const FRAME_COUNTS: Readonly<Record<SequenceName, number>> = {
  sunglasses: 190,
  sitting: 190,
  zoom: 190,
  explode: 143,
  fire: 193,
};

/**
 * Ordered, contiguous segments from 0. Past the last segment's end the final frame
 * holds until TIMELINE_END, while the contact copy scrolls in over the finished shot.
 */
export const SEQUENCES: readonly SequenceDefinition[] = [
  { name: 'sunglasses', frameCount: FRAME_COUNTS.sunglasses, start: 0, end: 0.25 },
  { name: 'sitting', frameCount: FRAME_COUNTS.sitting, start: 0.25, end: 0.49 },
  { name: 'zoom', frameCount: FRAME_COUNTS.zoom, start: 0.49, end: 0.75 },
  { name: 'explode', frameCount: FRAME_COUNTS.explode, start: 0.75, end: 1 },
  { name: 'fire', frameCount: FRAME_COUNTS.fire, start: 1, end: 1.55 },
];

export const TIMELINE_END = 1.65;

/**
 * Timeline position where the phoenix starts rising in the `fire` shot. The page places it where
 * the last card has scrolled off, so the reveal plays with nothing over it.
 */
export const RISE_START = 1.3;

/** One chapter per shot: shown by the corner timecode and the chapter titles at each cut. */
export const CHAPTER_TITLES: Readonly<Record<SequenceName, string>> = {
  sunglasses: 'Introduction',
  sitting: 'The builder',
  zoom: 'The work',
  explode: 'The machine',
  fire: "What's next",
};

/** Frame rate the corner timecode counts in (the frames were cut from 24 fps footage). */
export const TIMECODE_FPS = 24;

/**
 * Time constant (ms) of the film's catch-up to the scroll position. A mouse-wheel notch jumps
 * the page ~100px at once; the film glides there instead of skipping a dozen frames, and lands
 * on the scroll position ~0.25s after scrolling stops (see CATCH_UP_SNAP_PX). Never moves on its own.
 */
export const SCROLL_CATCH_UP_MS = 60;

/** Remaining catch-up distance (px of scroll, a fraction of a frame) at which the film lands. */
export const CATCH_UP_SNAP_PX = 2;

/** Scroll jumps longer than this many viewports (nav links, Home/End) cut straight to the frame. */
export const SCROLL_SNAP_VIEWPORTS = 1.5;

/**
 * Scroll distance, in viewports either side of a cut, across which its dissolve plays. The cut
 * sits where its chapter title block meets the top of the viewport (title centred on screen).
 */
export const CUT_SCROLL_HALF = 0.3;

/** Opening shot: streamed (see PRIORITY_LO_STEP) before the loading bar is dismissed. */
export const PRIORITY_SEQUENCE: SequenceName = 'sunglasses';

/** The loading bar waits for every Nth low-tier frame of the opening shot, plus its first full frame. */
export const PRIORITY_LO_STEP = 6;

/**
 * `full`: 1600×900 frames in /sequence. `portrait`: the centre 506×900 of the same
 * frames, scaled to 432×768, in /sequence-portrait (same frame counts): the region a
 * portrait phone shows with cover fitting anyway, at a fraction of the bytes and decode cost.
 */
export type FrameSet = 'full' | 'portrait';

/**
 * `hi`: the frames above. `lo`: the same frames at 30% (full) or 50% (portrait) width, about a
 * seventh (full) of the bytes. The whole lo tier streams in first, so any scroll position has a
 * frame within a few seconds even on a slow link; hi frames replace them around the scroll position.
 */
export type FrameTier = 'lo' | 'hi';

export const FRAME_SIZES: Readonly<Record<FrameSet, Record<FrameTier, { width: number; height: number }>>> = {
  full: { hi: { width: 1600, height: 900 }, lo: { width: 480, height: 270 } },
  portrait: { hi: { width: 432, height: 768 }, lo: { width: 216, height: 384 } },
};

/** Viewports narrower than this width/height ratio load the portrait set. */
export const PORTRAIT_MAX_ASPECT = 0.75;

/** Parallel frame downloads once the loading bar is gone. */
export const LOAD_CONCURRENCY = 8;

/**
 * Decoded frames kept ready around the scroll position, as memory budgets (RGBA bytes) per tier.
 * Drawing only ever uses these pre-decoded bitmaps, so no frame is decoded on the main thread
 * mid-scroll. The lo window is several times wider: a fast flick lands on a decoded lo frame at
 * once and sharpens when its hi frame is ready. Full: ~28 hi + ~155 lo frames; portrait: ~72 + ~145.
 */
export const DECODE_BUDGET_BYTES: Readonly<Record<FrameSet, Record<FrameTier, number>>> = {
  full: { hi: 160 * 1024 * 1024, lo: 80 * 1024 * 1024 },
  portrait: { hi: 96 * 1024 * 1024, lo: 48 * 1024 * 1024 },
};

/** Share of each decode window placed ahead of the scroll position (scrolling down is the norm). */
export const DECODE_AHEAD_SHARE = 0.7;

/** Parallel decodes per tier: lo decodes are quick, so they never queue behind hi ones. */
export const DECODE_CONCURRENCY: Readonly<Record<FrameTier, number>> = { hi: 2, lo: 2 };

/**
 * Largest gap (in frames) the canvas cross-fades across while scrolling; wider gaps snap to the
 * closer frame. Phones blend wider gaps; on a large screen a wide blend reads as a double exposure.
 * Full covers the lo tier's every-4th-frame pass, so an early fast scroll still moves smoothly.
 */
export const MAX_BLEND_GAP: Readonly<Record<FrameSet, number>> = {
  full: 4,
  portrait: 8,
};

/**
 * Coarse-to-fine background loading. Each pass requests every `step`th frame of a tier, either
 * of the shot on screen and the next one (`near`) or of every shot (`all`). The light lo tier
 * covers the whole film first (every 4th frame in ~2.5 MB, then the rest: ~10 MB in all), so no
 * scroll position is without a nearby frame even seconds into a visit on a slow link; hi detail
 * then fills in where it's needed first. The exact frames on screen always jump the queue (see
 * the engine's nextFetch), so a screen at rest sharpens at once.
 */
export const LOAD_PASSES: readonly { tier: FrameTier; step: number; scope: 'near' | 'all' }[] = [
  { tier: 'lo', step: 4, scope: 'near' },
  { tier: 'lo', step: 4, scope: 'all' },
  { tier: 'lo', step: 2, scope: 'near' },
  { tier: 'lo', step: 2, scope: 'all' },
  { tier: 'lo', step: 1, scope: 'near' },
  { tier: 'lo', step: 1, scope: 'all' },
  { tier: 'hi', step: 4, scope: 'near' },
  { tier: 'hi', step: 2, scope: 'near' },
  { tier: 'hi', step: 1, scope: 'near' },
  { tier: 'hi', step: 4, scope: 'all' },
  { tier: 'hi', step: 2, scope: 'all' },
  { tier: 'hi', step: 1, scope: 'all' },
];

export interface CutBridge {
  from: SequenceName;
  to: SequenceName;
  /** Half the dissolve length, in timeline units, centred on the `to` sequence's start. */
  halfWidth: number;
  /** Peak darkening at the cut's midpoint; 0 is a plain cross-dissolve. */
  maxDarkness: number;
}

/**
 * Cross-dissolves across the cuts between shots: dip-to-dark for the hard cuts, a short plain
 * dissolve where two shots nearly match (zoom → explode) so the small jump doesn't read as a hitch.
 */
export const CUT_BRIDGES: readonly CutBridge[] = [
  { from: 'sunglasses', to: 'sitting', halfWidth: 0.02, maxDarkness: 0.85 },
  { from: 'sitting', to: 'zoom', halfWidth: 0.012, maxDarkness: 0.6 },
  { from: 'zoom', to: 'explode', halfWidth: 0.008, maxDarkness: 0 },
  { from: 'explode', to: 'fire', halfWidth: 0.02, maxDarkness: 0.85 },
];

/** #242633 as an rgb triplet for canvas fills. */
export const BRIDGE_RGB = '36, 38, 51';

export function frameUrl(name: SequenceName, index: number, set: FrameSet, tier: FrameTier): string {
  const root = `${set === 'portrait' ? 'sequence-portrait' : 'sequence'}${tier === 'lo' ? '-lo' : ''}`;
  return `/${root}/${name}/frame_${String(index + 1).padStart(4, '0')}.webp`;
}
