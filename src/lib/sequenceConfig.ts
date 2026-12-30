/**
 * Frame sequences for the site's films. Each page with a film plays one Reel: its shots, their
 * places on the timeline, chapter titles and cuts. Everything else here (frame sets, loading,
 * glide) is shared tuning.
 *
 * A reel's frames live in /public/<frameBase>/<tier root>/<shot>/frame_0001.webp … (the home reel's
 * frameBase is empty: /public/sequence/<shot>/…; see FRAME_SETS for the tiers), cut from AI-upscaled
 * 4K masters of the 24fps source videos by scripts/sequence/export-frames.sh. Frame counts are the
 * exact number of files in each folder: update them whenever a sequence is re-exported.
 *
 * Positions are in timeline units. The page's content decides how much scrolling each
 * unit takes (see src/lib/filmScroll.ts): each cut sits at its chapter title.
 */

/** The home reel's shots. */
export type SequenceName = 'sunglasses' | 'sitting' | 'zoom' | 'explode' | 'fire';

export interface SequenceDefinition {
  name: string;
  frameCount: number;
  /** Timeline position of the first frame. */
  start: number;
  /** Timeline position of the last frame. */
  end: number;
}

/**
 * Timeline position where the phoenix starts rising in the home reel's `fire` shot. The page places
 * it where the last card has scrolled off, so the reveal plays with nothing over it.
 */
export const RISE_START = 1.3;

/** Frame rate the corner timecode counts in (the frames were cut from 24 fps footage). */
export const TIMECODE_FPS = 24;

/**
 * Time constant (ms) of the film's glide towards the scroll position: like a camera on a dolly,
 * it eases in and out of every move instead of starting and stopping dead, and a mouse-wheel notch
 * (~100px at once) becomes a smooth push rather than a skip of a dozen frames. It settles ~0.35s
 * after scrolling stops (95%) and never moves without a scroll to follow.
 */
export const SCROLL_CATCH_UP_MS = 115;

/** Remaining glide distance (px of scroll, a fraction of a frame) at which the film lands. */
export const CATCH_UP_SNAP_PX = 3;

/** Scroll jumps longer than this many viewports (nav links, Home/End) cut straight to the frame. */
export const SCROLL_SNAP_VIEWPORTS = 1.5;

/**
 * Scroll distance, in viewports either side of a cut, across which its dissolve plays. The cut
 * sits where its chapter title block meets the top of the viewport (title centred on screen).
 */
export const CUT_SCROLL_HALF = 0.3;

/** The loading bar waits for every Nth low-tier frame of the opening shot, plus its first full frame. */
export const PRIORITY_LO_STEP = 6;

/**
 * `uhd`: for screens that show the film at more than 1080p (Retina laptops, 4K and 5K displays).
 * `full`: other landscape screens. `portrait`: the centre 1216×2160 of the 4K masters, the region
 * a portrait phone shows with cover fitting anyway. All sets share frame counts.
 */
export type FrameSet = 'uhd' | 'full' | 'portrait';

/** A rung of a set's quality ladder; LOAD_PASSES refer to rungs by this name. */
export type FrameTier = 'lo' | 'mid' | 'hi';

export interface TierSpec {
  tier: FrameTier;
  /** Folder under /public. */
  root: string;
  width: number;
  height: number;
  /**
   * Decoded frames kept ready around the scroll position, as a memory budget (RGBA bytes at the
   * frame's own size); halved on devices reporting 4 GB of memory or less.
   */
  budget: number;
  /** Parallel decodes. */
  decoders: number;
  /**
   * A frame of this rung this many frames from the exact position is shown in preference to any
   * lower rung (unset on the bottom rung, which stands in wherever nothing better is near). A
   * negative reach never shows the rung in that state.
   */
  reach?: { rest: number; moving: number };
}

const MB = 1024 * 1024;

/**
 * Each set's tiers, lowest first. The bottom rung is light: it reaches furthest ahead while the
 * others stream in, and stands in mid-flick where nothing sharper is decoded yet. Upper rungs win
 * whenever one is close by: in motion a few frames of offset go unnoticed, a soft frame doesn't.
 * The uhd set's 4K rung only ever shows the film at rest: putting a new 4K frame on screen costs
 * ~20 ms in Chrome (a 33 MB bitmap to the GPU) and its decode ~40 ms in Safari, so frames that
 * change every refresh run on 1080p, and the exact frame sharpens to 4K once the film settles.
 * Every tier is cut from AI-upscaled 4K masters by scripts/sequence/export-frames.sh.
 */
export const FRAME_SETS: Readonly<Record<FrameSet, readonly TierSpec[]>> = {
  uhd: [
    { tier: 'lo', root: 'sequence-lo', width: 960, height: 540, budget: 96 * MB, decoders: 2 },
    { tier: 'mid', root: 'sequence', width: 1920, height: 1080, budget: 240 * MB, decoders: 3, reach: { rest: 3, moving: 6 } },
    { tier: 'hi', root: 'sequence-uhd', width: 3840, height: 2160, budget: 170 * MB, decoders: 1, reach: { rest: 0, moving: -1 } },
  ],
  full: [
    { tier: 'lo', root: 'sequence-lo', width: 960, height: 540, budget: 128 * MB, decoders: 2 },
    { tier: 'hi', root: 'sequence', width: 1920, height: 1080, budget: 300 * MB, decoders: 3, reach: { rest: 3, moving: 6 } },
  ],
  portrait: [
    { tier: 'lo', root: 'sequence-portrait-lo', width: 270, height: 480, budget: 60 * MB, decoders: 2 },
    { tier: 'hi', root: 'sequence-portrait', width: 720, height: 1280, budget: 160 * MB, decoders: 3, reach: { rest: 4, moving: 8 } },
  ],
};

/** Viewports narrower than this width/height ratio load the portrait set. */
export const PORTRAIT_MAX_ASPECT = 0.75;

/**
 * Landscape screens whose canvas needs more device pixels across than this (1080p frames would be
 * stretched by more than 25%) load the uhd set, unless the device is low on memory or asks to save data.
 */
export const UHD_MIN_CANVAS_WIDTH = 2400;

/** Parallel frame downloads once the loading bar is gone (HTTP/2: more requests in flight hide per-request latency, e.g. a cold CDN edge). */
export const LOAD_CONCURRENCY = 12;

/** Share of each decode window placed ahead of the scroll position (scrolling down is the norm). */
export const DECODE_AHEAD_SHARE = 0.7;

/**
 * How far ahead (ms of the film's current travel) decoding aims: about the time a frame takes from
 * the decode queue to the screen, so in a fast scroll frames are ready where the film arrives.
 */
export const DECODE_LEAD_MS = 60;

/**
 * Coarse-to-fine background loading; passes for a tier the set doesn't have are skipped. Each
 * pass requests every `step`th frame of a tier within `ahead` frames of the frame in view in the
 * direction of travel and `behind` frames the other way, nearest first. A viewport of scrolling
 * moves the film about 40–75 frames, so sharp frames cover the next screen or so and the lo tier
 * a few screens. Nothing further loads until the reader approaches it: a visitor who reads only
 * the opening downloads only the opening. The exact frames on screen jump the queue whenever the
 * page is at rest (see the engine's pump).
 */
export const LOAD_PASSES: readonly { tier: FrameTier; step: number; ahead: number; behind: number }[] = [
  { tier: 'lo', step: 4, ahead: 96, behind: 24 },
  { tier: 'mid', step: 2, ahead: 48, behind: 16 },
  { tier: 'hi', step: 2, ahead: 48, behind: 16 },
  { tier: 'lo', step: 4, ahead: 240, behind: 60 },
  { tier: 'mid', step: 1, ahead: 48, behind: 16 },
  { tier: 'hi', step: 1, ahead: 48, behind: 16 },
];

export interface CutBridge {
  from: string;
  to: string;
  /** Half the dissolve length, in timeline units, centred on the `to` sequence's start. */
  halfWidth: number;
  /** Peak darkening at the cut's midpoint; 0 is a plain cross-dissolve. */
  maxDarkness: number;
}

/** #242633 as an rgb triplet for canvas fills. */
export const BRIDGE_RGB = '36, 38, 51';

/** One page's film. */
export interface Reel {
  /** 'home', 'services', … */
  id: string;
  /** URL path under /public holding the reel's tier folders ('' for the home reel). */
  frameBase: string;
  /**
   * Ordered, contiguous segments from 0. Past the last segment's end the final frame holds until
   * `timelineEnd`, while the closing copy scrolls in over the finished shot.
   */
  sequences: readonly SequenceDefinition[];
  timelineEnd: number;
  /** One chapter per shot: shown by the corner timecode and the chapter titles at each cut. */
  chapterTitles: Readonly<Record<string, string>>;
  /** Word set before the chapter number in the chapter titles ("Chapter 02"). */
  chapterLabel: string;
  /** Opening shot: streamed (see PRIORITY_LO_STEP) before the loading bar is dismissed. */
  priority: string;
  /** Cross-dissolves across the cuts between shots. */
  bridges: readonly CutBridge[];
  /**
   * A time of day for the corner to show instead of the film's timecode: when each shot starts and
   * when the last one ends, in minutes after midnight. The clock runs evenly through each shot.
   */
  clock?: { starts: Readonly<Record<string, number>>; end: number };
}

export const HOME_REEL: Reel = {
  id: 'home',
  frameBase: '',
  sequences: [
    { name: 'sunglasses', frameCount: 190, start: 0, end: 0.25 },
    { name: 'sitting', frameCount: 190, start: 0.25, end: 0.49 },
    { name: 'zoom', frameCount: 190, start: 0.49, end: 0.75 },
    { name: 'explode', frameCount: 143, start: 0.75, end: 1 },
    { name: 'fire', frameCount: 193, start: 1, end: 1.55 },
  ] satisfies (SequenceDefinition & { name: SequenceName })[],
  timelineEnd: 1.65,
  chapterTitles: {
    sunglasses: 'Introduction',
    sitting: 'The builder',
    zoom: 'The work',
    explode: 'The machine',
    fire: "What's next",
  } satisfies Record<SequenceName, string>,
  chapterLabel: 'Chapter',
  priority: 'sunglasses' satisfies SequenceName,
  // Dip-to-dark for the hard cuts, a short plain dissolve where two shots nearly match
  // (zoom → explode) so the small jump doesn't read as a hitch.
  bridges: [
    { from: 'sunglasses', to: 'sitting', halfWidth: 0.02, maxDarkness: 0.85 },
    { from: 'sitting', to: 'zoom', halfWidth: 0.012, maxDarkness: 0.6 },
    { from: 'zoom', to: 'explode', halfWidth: 0.008, maxDarkness: 0 },
    { from: 'explode', to: 'fire', halfWidth: 0.02, maxDarkness: 0.85 },
  ] satisfies (CutBridge & { from: SequenceName; to: SequenceName })[],
};

/**
 * The services page film: one working day in one continuous take, from the plan on the glass board
 * in the morning to the system running at night. Each clip was generated to start on the frame the
 * previous one ends on, so the cuts are near-matches: a short plain dissolve hides the small jump.
 */
export const SERVICES_REEL: Reel = {
  id: 'services',
  frameBase: 'services',
  sequences: [
    { name: 'plan', frameCount: 188, start: 0, end: 0.2 },
    { name: 'code', frameCount: 188, start: 0.2, end: 0.4 },
    { name: 'spark', frameCount: 188, start: 0.4, end: 0.6 },
    { name: 'system', frameCount: 188, start: 0.6, end: 0.8 },
    { name: 'shipped', frameCount: 188, start: 0.8, end: 1 },
  ],
  timelineEnd: 1.08,
  chapterTitles: {
    plan: 'The whiteboard',
    code: 'Pick your crew',
    spark: 'Something clicks',
    system: 'It builds itself',
    shipped: 'Shipped',
  },
  chapterLabel: 'Chapter',
  priority: 'plan',
  bridges: [
    { from: 'plan', to: 'code', halfWidth: 0.008, maxDarkness: 0 },
    { from: 'code', to: 'spark', halfWidth: 0.008, maxDarkness: 0 },
    { from: 'spark', to: 'system', halfWidth: 0.008, maxDarkness: 0 },
    { from: 'system', to: 'shipped', halfWidth: 0.008, maxDarkness: 0 },
  ],
  clock: {
    starts: { plan: 9 * 60, code: 10 * 60 + 30, spark: 14 * 60, system: 18 * 60, shipped: 22 * 60 },
    end: 23 * 60 + 30,
  },
};

/**
 * Moments of the services film the page plays with nothing over it (from, to: timeline positions):
 * the spark bursting into a network, the system assembling itself, and the day turning to night.
 */
export const SERVICES_REVEALS = {
  spark: [0.48, 0.544],
  system: [0.65, 0.71],
  night: [0.84, 0.904],
} as const;

/** URL of frame `index` (0-based) of sequence `name` in the tier stored under `root` of the reel at `base`. */
export function frameUrl(base: string, root: string, name: string, index: number): string {
  return `${base ? `/${base}` : ''}/${root}/${name}/frame_${String(index + 1).padStart(4, '0')}.webp`;
}
