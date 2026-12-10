import {
  BRIDGE_RGB,
  CUT_BRIDGES,
  DECODE_AHEAD_SHARE,
  DECODE_BUDGET_BYTES,
  DECODE_CONCURRENCY,
  FRAME_SIZES,
  LOAD_CONCURRENCY,
  LOAD_PASSES,
  MAX_BLEND_GAP,
  PORTRAIT_MAX_ASPECT,
  PRIORITY_LO_STEP,
  PRIORITY_SEQUENCE,
  TIMELINE_END,
  frameUrl,
  type FrameSet,
  type FrameTier,
} from '@/lib/sequenceConfig';
import {
  SHOTS,
  TOTAL_FRAMES,
  frameIndexAt,
  framePositionAt,
  shotByName,
  shotIndexAt,
  type Shot,
} from '@/lib/sequenceTimeline';

const MAX_DPR = 2;
/** Decoded frames this far outside their decode window survive (hysteresis against churn). */
const EVICT_MARGIN = 8;
/** Cross-fade amounts are quantised to this many steps, so sub-pixel scrolls don't redraw. */
const BLEND_STEPS = 32;
/** Decoded quality of a frame. */
const NONE = 0;
const LO = 1;
const HI = 2;
const TIERS: readonly FrameTier[] = ['lo', 'hi'];
const QUALITY: Readonly<Record<FrameTier, number>> = { lo: LO, hi: HI };

/** Shot index of each global frame. */
const SHOT_OF = SHOTS.reduce((map, shot, s) => map.fill(s, shot.offset, shot.offset + shot.frameCount), new Uint8Array(TOTAL_FRAMES));

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** `object-fit: cover` for canvas: fill the viewport, crop the overflow evenly. Works for either tier. */
function drawCover(ctx: CanvasRenderingContext2D, img: ImageBitmap, w: number, h: number, alpha = 1) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}

export interface FilmEngine {
  /** Draws timeline position `t`. `moving`: scrolling, so neighbouring frames may cross-fade. */
  render(t: number, moving: boolean): void;
  destroy(): void;
}

interface FilmEngineOptions {
  /** Share (0–1) of the opening shot loaded so far. */
  onProgress(fraction: number): void;
  /** The opening frame is decoded and drawable: the loading screen can lift. */
  onReady(): void;
}

/**
 * Streams, decodes and draws the film's frames. Two tiers: the light lo tier covers the whole
 * film within seconds and keeps a wide window decoded, so any scroll position, however fast it
 * is reached, has a frame ready; hi frames replace them around the scroll position. Drawing only
 * ever uses decoded bitmaps, so nothing is decoded on the main thread mid-scroll.
 */
export function createFilmEngine(canvas: HTMLCanvasElement, { onProgress, onReady }: FilmEngineOptions): FilmEngine | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  // Chosen once per load; a later rotation keeps this set and cover-fits it.
  const frameSet: FrameSet = window.innerWidth / window.innerHeight < PORTRAIT_MAX_ASPECT ? 'portrait' : 'full';
  const sizes = FRAME_SIZES[frameSet];
  const maxBlendGap = MAX_BLEND_GAP[frameSet];
  const windows = Object.fromEntries(
    TIERS.map((tier) => {
      const frames = Math.floor(DECODE_BUDGET_BYTES[frameSet][tier] / (sizes[tier].width * sizes[tier].height * 4));
      const ahead = Math.round(frames * DECODE_AHEAD_SHARE);
      return [tier, { ahead, behind: frames - ahead }];
    }),
  ) as Record<FrameTier, { ahead: number; behind: number }>;

  let cancelled = false;
  let raf: number | null = null;
  let lastKey = '';
  let width = 0;
  let height = 0;
  /** Decode size for hi frames when the canvas shows them smaller than they are; null: native. */
  let hiDecodeSize: { resizeWidth: number; resizeHeight: number } | null = null;
  let t = 0;
  let moving = false;
  /** The opening is loaded and background streaming has begun. */
  let streaming = false;

  const blobs: Record<FrameTier, (Blob | undefined)[]> = { lo: new Array(TOTAL_FRAMES), hi: new Array(TOTAL_FRAMES) };
  const requested: Record<FrameTier, Uint8Array> = { lo: new Uint8Array(TOTAL_FRAMES), hi: new Uint8Array(TOTAL_FRAMES) };
  /** Decoded frames inside the decode windows; the only thing ever drawn. */
  const bitmaps: (ImageBitmap | undefined)[] = new Array(TOTAL_FRAMES);
  const quality = new Uint8Array(TOTAL_FRAMES);
  const decoding = new Uint8Array(TOTAL_FRAMES);
  const activeDecodes: Record<FrameTier, number> = { lo: 0, hi: 0 };

  /** Global index of the frame in view; the decode windows are placed around it. */
  let center = 0;
  /** Global indices of the exact frames the timeline position calls for. */
  let wanted: number[] = [0];
  /** Shot the timeline is in, and the shot whose frame is on the canvas. */
  let targetShot = 0;
  let drawnShot = -1;

  const bridges = CUT_BRIDGES.map((bridge) => {
    const toShot = shotByName(bridge.to);
    return { ...bridge, fromShot: shotByName(bridge.from), toShot, start: toShot.start - bridge.halfWidth };
  });

  const inWindow = (g: number, tier: FrameTier, margin = 0) =>
    g >= center - windows[tier].behind - margin && g <= center + windows[tier].ahead + margin;

  const drop = (g: number) => {
    bitmaps[g]?.close();
    bitmaps[g] = undefined;
    quality[g] = NONE;
  };

  const moveWindow = (g: number) => {
    if (g === center) return;
    center = g;
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (!quality[i]) continue;
      // Outside the lo window: gone. A hi frame outside the hi window: dropped, and refilled from lo.
      if (!inWindow(i, 'lo', EVICT_MARGIN) || (quality[i] === HI && !inWindow(i, 'hi', EVICT_MARGIN))) drop(i);
    }
    pumpDecode();
  };

  /** Decoded frames at or below and at or above fractional position `pos` within `shot` (-1 when none). */
  const bracketFrames = (shot: Shot, pos: number) => {
    let below = -1;
    for (let i = Math.floor(pos); i >= 0; i--) {
      if (quality[shot.offset + i]) {
        below = i;
        break;
      }
    }
    let above = -1;
    for (let i = Math.ceil(pos); i < shot.frameCount; i++) {
      if (quality[shot.offset + i]) {
        above = i;
        break;
      }
    }
    return { below, above };
  };

  /** Closest decoded frame to `index` within `shot`, so a frame still in flight never blanks the canvas. */
  const nearestFrame = (shot: Shot, index: number) => {
    for (let d = 0; d < shot.frameCount; d++) {
      const before = index - d;
      if (before >= 0 && quality[shot.offset + before]) return before;
      const after = index + d;
      if (after < shot.frameCount && quality[shot.offset + after]) return after;
    }
    return -1;
  };

  const draw = () => {
    raf = null;
    if (!width || !height) return;
    const p = Math.min(TIMELINE_END, Math.max(0, t));
    targetShot = shotIndexAt(p);
    const shot = SHOTS[targetShot];
    moveWindow(shot.offset + frameIndexAt(shot, p));
    const bridge = bridges.find((b) => p > b.start && p < b.start + 2 * b.halfWidth);

    if (!bridge) {
      const pos = framePositionAt(shot, p);
      const lo = Math.floor(pos);
      const hi = Math.ceil(pos);
      wanted = lo === hi ? [shot.offset + lo] : [shot.offset + lo, shot.offset + hi];
      const { below, above } = bracketFrames(shot, pos);
      // Nothing decoded for this shot yet: keep whatever is on screen.
      if (below < 0 && above < 0) return;
      const nearest = above < 0 || (below >= 0 && pos - below <= above - pos) ? below : above;
      // While moving, cross-fade the decoded frames either side of the exact position: sub-frame
      // smooth when neighbours are decoded, a soft transition across frames still streaming in.
      // At rest, one frame: a held blend reads as a double image where the subject moves.
      const blend = moving && below >= 0 && above > below && above - below <= maxBlendGap;
      const base = blend ? below : nearest;
      const mix = blend ? Math.round(((pos - below) / (above - below)) * BLEND_STEPS) / BLEND_STEPS : 0;
      const a = shot.offset + base;
      const b = shot.offset + above;
      const key = `${a}.${quality[a]}:${mix > 0 ? `${b}.${quality[b]}` : '-'}:${mix}`;
      if (key === lastKey) return;
      lastKey = key;
      drawnShot = targetShot;
      drawCover(ctx, bitmaps[a]!, width, height);
      if (mix > 0) drawCover(ctx, bitmaps[b]!, width, height, mix);
      return;
    }

    const k = (p - bridge.start) / (2 * bridge.halfWidth);
    const fromTarget = frameIndexAt(bridge.fromShot, p);
    const toTarget = frameIndexAt(bridge.toShot, p);
    wanted = [bridge.fromShot.offset + fromTarget, bridge.toShot.offset + toTarget];
    const a = nearestFrame(bridge.fromShot, fromTarget);
    const b = nearestFrame(bridge.toShot, toTarget);
    if (a < 0 && b < 0) return;
    const ga = bridge.fromShot.offset + a;
    const gb = bridge.toShot.offset + b;
    const key = `bridge:${bridge.to}:${a}.${quality[ga]}:${b}.${quality[gb]}:${k.toFixed(3)}`;
    if (key === lastKey) return;
    lastKey = key;
    drawnShot = targetShot;
    if (a >= 0) drawCover(ctx, bitmaps[ga]!, width, height);
    if (b >= 0) drawCover(ctx, bitmaps[gb]!, width, height, a >= 0 ? smoothstep(k) : 1);
    if (bridge.maxDarkness > 0) {
      ctx.fillStyle = `rgba(${BRIDGE_RGB}, ${bridge.maxDarkness * Math.sin(Math.PI * k)})`;
      ctx.fillRect(0, 0, width, height);
    }
  };

  const scheduleDraw = () => {
    if (raf === null) raf = requestAnimationFrame(draw);
  };

  /** Next frame to decode in `tier`: the exact frames first, then outwards from the frame in view. */
  const nextDecode = (tier: FrameTier) => {
    const q = QUALITY[tier];
    const decodable = (g: number) => g >= 0 && g < TOTAL_FRAMES && !decoding[g] && quality[g] < q && blobs[tier][g] !== undefined;
    for (const g of wanted) if (decodable(g)) return g;
    const { ahead, behind } = windows[tier];
    for (let k = 0; k <= ahead; k++) {
      if (decodable(center + k)) return center + k;
      const back = center - Math.ceil((k * behind) / ahead);
      if (back < center && decodable(back)) return back;
    }
    return -1;
  };

  const decode = (g: number, tier: FrameTier) => {
    activeDecodes[tier] += 1;
    decoding[g] = 1;
    const blob = blobs[tier][g]!;
    const decoded = tier === 'hi' && hiDecodeSize ? createImageBitmap(blob, { ...hiDecodeSize, resizeQuality: 'medium' }) : createImageBitmap(blob);
    decoded
      .then(
        (bitmap) => {
          if (cancelled || !inWindow(g, tier, EVICT_MARGIN) || quality[g] >= QUALITY[tier]) {
            bitmap.close();
            return;
          }
          bitmaps[g]?.close();
          bitmaps[g] = bitmap;
          quality[g] = QUALITY[tier];
          // Repaint for the exact frames in view (including a sharper copy of one on screen), or for
          // the first frame of a shot the canvas hasn't shown yet. Never for a merely closer frame:
          // that would make the film creep forward with nobody scrolling.
          if (wanted.includes(g) || (drawnShot !== targetShot && SHOT_OF[g] === targetShot)) scheduleDraw();
        },
        // Undecodable frame: drop it so it isn't retried; the other tier or a neighbour stands in.
        () => {
          blobs[tier][g] = undefined;
        },
      )
      .finally(() => {
        activeDecodes[tier] -= 1;
        decoding[g] = 0;
        pumpDecode();
      });
  };

  const pumpDecode = () => {
    // Lo first: it's quick, and guarantees a frame wherever the hi tier hasn't caught up.
    for (const tier of TIERS) {
      while (!cancelled && activeDecodes[tier] < DECODE_CONCURRENCY[tier]) {
        const g = nextDecode(tier);
        if (g < 0) break;
        decode(g, tier);
      }
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    // Never render more pixels than the hi frames carry: `cover` is CSS px per frame px.
    const hi = sizes.hi;
    const cover = Math.max(width / hi.width, height / hi.height);
    const scale = Math.max(1, Math.min(window.devicePixelRatio || 1, MAX_DPR, 1 / cover));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    // Hi frames shown well below their size are decoded at the size they're drawn: less memory per
    // frame and a 1:1 draw.
    const shown = cover * scale;
    hiDecodeSize = shown < 0.9 ? { resizeWidth: Math.round(hi.width * shown), resizeHeight: Math.round(hi.height * shown) } : null;
    // Resizing resets the context; restore the CSS-pixel transform and smoothing.
    // Default (bilinear) quality: 'high' is markedly slower per draw on mobile Safari.
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    lastKey = '';
    draw();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const fetchFrame = (g: number, tier: FrameTier): Promise<void> => {
    if (requested[tier][g]) return Promise.resolve();
    requested[tier][g] = 1;
    const shot = SHOTS[SHOT_OF[g]];
    return fetch(frameUrl(shot.name, g - shot.offset, frameSet, tier))
      .then((res) => (res.ok ? res.blob() : undefined))
      .then(
        (blob) => {
          if (cancelled || !blob) return;
          blobs[tier][g] = blob;
          if (inWindow(g, tier)) pumpDecode();
        },
        // Network failure: the other tier or a neighbouring frame stands in.
        () => undefined,
      );
  };

  /**
   * Next download, following LOAD_PASSES. Shots go by urgency (on screen, the ones after it,
   * then the ones before); in the shot on screen, frames ahead come first.
   */
  const nextFetch = (): [number, FrameTier] | null => {
    // At rest the exact frames in view jump the queue (lo, then hi), so the screen settles on a sharp
    // frame. Mid-scroll they change every frame: chasing them would spend the bandwidth on frames
    // already scrolled past, so the passes below (which start at the frame in view) lead instead.
    if (!moving) for (const tier of TIERS) for (const g of wanted) if (!requested[tier][g]) return [g, tier];
    const p = Math.min(TIMELINE_END, Math.max(0, t));
    const current = shotIndexAt(p);
    const order = [...SHOTS.slice(current), ...SHOTS.slice(0, current).reverse()];
    for (const { tier, step, scope } of LOAD_PASSES) {
      for (const shot of scope === 'near' ? order.slice(0, 2) : order) {
        const from = shot === SHOTS[current] ? frameIndexAt(shot, p) : 0;
        for (let k = 0; k < shot.frameCount; k++) {
          const i = (from + k) % shot.frameCount;
          if (i % step === 0 && !requested[tier][shot.offset + i]) return [shot.offset + i, tier];
        }
      }
    }
    return null;
  };

  /** Keeps LOAD_CONCURRENCY downloads in flight, choosing each next frame as a slot frees up. */
  let inFlight = 0;
  const pump = () => {
    while (!cancelled && inFlight < LOAD_CONCURRENCY) {
      const next = nextFetch();
      if (!next) return;
      inFlight += 1;
      void fetchFrame(...next).then(() => {
        inFlight -= 1;
        pump();
      });
    }
  };

  // Opening: every PRIORITY_LO_STEP-th lo frame of the first shot plus its first hi frame, decoded,
  // before the loading screen lifts: the opening scrub works at once and the first frame is sharp.
  const priority = shotByName(PRIORITY_SEQUENCE);
  const priorityLo: number[] = [];
  for (let i = 0; i < priority.frameCount; i += PRIORITY_LO_STEP) priorityLo.push(priority.offset + i);
  const first = priority.offset;
  const total = priorityLo.length + 1;
  let done = 0;
  const counted = (loading: Promise<void>) =>
    loading.then(() => {
      done += 1;
      if (!cancelled) onProgress(done / total);
    });
  Promise.all([counted(fetchFrame(first, 'hi')), ...priorityLo.map((g) => counted(fetchFrame(g, 'lo')))]).then(async () => {
    if (cancelled) return;
    const blob = blobs.hi[first] ?? blobs.lo[first];
    if (blob && !quality[first]) {
      decoding[first] = 1;
      try {
        bitmaps[first] = await createImageBitmap(blob);
        quality[first] = blobs.hi[first] ? HI : LO;
      } catch {
        // Undecodable: the loader still lifts and the nearest decoded frame stands in.
      }
      decoding[first] = 0;
    }
    if (cancelled) return;
    onReady();
    streaming = true;
    scheduleDraw();
    pumpDecode();
    pump();
  });

  return {
    render(nextT, nextMoving) {
      t = nextT;
      moving = nextMoving;
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      draw();
      // Come to rest: the exact frame's hi version jumps the download queue (see nextFetch).
      if (!moving && streaming) pump();
    },
    destroy() {
      cancelled = true;
      resizeObserver.disconnect();
      if (raf !== null) cancelAnimationFrame(raf);
      for (const bitmap of bitmaps) bitmap?.close();
    },
  };
}
