import {
  BRIDGE_RGB,
  DECODE_AHEAD_SHARE,
  DECODE_LEAD_MS,
  FRAME_SETS,
  LOAD_CONCURRENCY,
  LOAD_PASSES,
  PORTRAIT_MAX_ASPECT,
  PRIORITY_LO_STEP,
  UHD_MIN_CANVAS_WIDTH,
  frameUrl,
  type FrameSet,
  type Reel,
} from '@/lib/sequenceConfig';
import { createTimeline, type Shot } from '@/lib/sequenceTimeline';
import { createFrameDecoder } from './frameDecoder';

const MAX_DPR = 2;
/** Decoded frames this far outside their decode window survive (hysteresis against churn). */
const EVICT_MARGIN = 8;
/** A move of more than this many frames between two draws is a jump, not travel (see velocity). */
const TELEPORT_FRAMES = 40;
/**
 * At rest the frame on screen is kept when it's this close to the exact one, and sharpened in
 * place (see draw): stepping to the exact frame later would move the film after the scroll stopped.
 */
const REST_HOLD_FRAMES = 3;
/** How long a sharper copy of the frame on screen takes to ease in (see sharpen). */
const SHARPEN_MS = 260;
/**
 * The film is gliding to a frame that hasn't changed for this long (the page itself stopped
 * scrolling): its rest-only copy (4K) starts loading and decoding before the glide ends.
 */
const HEADING_STABLE_MS = 60;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** `object-fit: cover` for canvas: fill the viewport, crop the overflow evenly. Works for any tier. */
function drawCover(ctx: CanvasRenderingContext2D, img: ImageBitmap, w: number, h: number, alpha = 1) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}

/** The frame set this device loads: chosen once per load; a later rotation or resize cover-fits it. */
function chooseFrameSet(memoryScale: number): FrameSet {
  if (window.innerWidth / window.innerHeight < PORTRAIT_MAX_ASPECT) return 'portrait';
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const lean = memoryScale < 1 || connection?.saveData === true || /(^|-)[23]g$/.test(connection?.effectiveType ?? '');
  // Device pixels across the canvas: the 16:9 frames cover the viewport, at up to MAX_DPR.
  const canvasWidth = Math.max(window.innerWidth, (window.innerHeight * 16) / 9) * Math.min(window.devicePixelRatio || 1, MAX_DPR);
  return canvasWidth > UHD_MIN_CANVAS_WIDTH && !lean ? 'uhd' : 'full';
}

export interface FilmEngine {
  /**
   * Draws timeline position `t`. `moving`: still scrolling (at rest, the exact frame's sharpest
   * version is fetched first). `restT`: where the film comes to rest if the scroll stops now.
   */
  render(t: number, moving: boolean, restT: number): void;
  destroy(): void;
}

interface FilmEngineOptions {
  /** Share (0–1) of the opening shot loaded so far. */
  onProgress(fraction: number): void;
  /** The opening frame is decoded and drawable: the loading screen can lift. */
  onReady(): void;
}

/**
 * Streams, decodes and draws the film's frames along a quality ladder (see FRAME_SETS): the light
 * bottom rung loads furthest ahead of the reader and keeps a wide window decoded, so a fast scroll
 * has a frame ready; sharper rungs take over around the scroll position. Frames load only as the
 * reader approaches them (see LOAD_PASSES).
 * Frames decode in Web Workers and drawing only ever uses decoded bitmaps, so nothing is decoded
 * on the main thread, mid-scroll or otherwise.
 * A frame's quality is its rung + 1 (0: nothing decoded); each frame holds one bitmap, its best.
 */
export function createFilmEngine(canvas: HTMLCanvasElement, reel: Reel, { onProgress, onReady }: FilmEngineOptions): FilmEngine | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  const { shots, totalFrames, shotByName, shotIndexAt, frameIndexAt } = createTimeline(reel);
  const { timelineEnd } = reel;
  /** Shot index of each global frame. */
  const shotOf = shots.reduce((map, shot, s) => map.fill(s, shot.offset, shot.offset + shot.frameCount), new Uint8Array(totalFrames));

  // Halve the decode budgets on devices that report little memory (Chromium only reports it).
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const memoryScale = deviceMemory !== undefined && deviceMemory <= 4 ? 0.5 : 1;
  const ladder = FRAME_SETS[chooseFrameSet(memoryScale)];
  const RUNGS = ladder.map((_, r) => r);
  const TOP = ladder.length;
  /**
   * Load passes for the rungs this set has, by rung index. A rung shown only at rest isn't streamed
   * in the background: its frames load one at a time, for the frame the film settles on.
   */
  const passes = LOAD_PASSES.flatMap(({ tier, step, ahead, behind }) => {
    const rung = ladder.findIndex((spec) => spec.tier === tier);
    return rung < 0 || (ladder[rung].reach?.moving ?? 0) < 0 ? [] : [{ rung, step, ahead, behind }];
  });

  /**
   * Decode windows per rung, sized from its budget. Frames always decode at their own size: asking
   * createImageBitmap to resize as well stalled Chrome's compositor for ~100 ms per frame.
   */
  const windows = ladder.map((spec) => {
    const frames = Math.floor((spec.budget * memoryScale) / (spec.width * spec.height * 4));
    const ahead = Math.round(frames * DECODE_AHEAD_SHARE);
    return { ahead, behind: frames - ahead };
  });
  const decoder = createFrameDecoder(Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 2)));

  let cancelled = false;
  let raf: number | null = null;
  let lastKey = '';
  let width = 0;
  let height = 0;
  let t = 0;
  let moving = false;
  /** The opening is loaded and background streaming has begun. */
  let streaming = false;
  /** Global index and rung quality of the whole frame on screen (-1 inside a cut bridge). */
  let shownFrame = -1;
  let shownQuality = 0;
  /** Animation frame of a sharpening in progress (see sharpen). */
  let sharpening: number | null = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** Whether the top rung is shown only at rest (4K): its copy of the resting frame loads early. */
  const restOnlyTop = (ladder[TOP - 1].reach?.moving ?? 0) < 0;
  /** Frame the glide is heading to (-1 in a cut bridge), since when, and its early top-rung copy. */
  let heading = -1;
  let headingSince = 0;
  let early: { g: number; bitmap: ImageBitmap } | null = null;

  const blobs = RUNGS.map(() => new Array<Blob | undefined>(totalFrames));
  const requested = RUNGS.map(() => new Uint8Array(totalFrames));
  /** Decoded frames inside the decode windows; the only thing ever drawn. */
  const bitmaps: (ImageBitmap | undefined)[] = new Array(totalFrames);
  const quality = new Uint8Array(totalFrames);
  const decoding = new Uint8Array(totalFrames);
  const activeDecodes = RUNGS.map(() => 0);

  /** Global index of the frame in view; the decode windows are placed around it. */
  let center = 0;
  /** Film velocity (frames per ms, smoothed) and when `center` last moved. */
  let velocity = 0;
  let centerAt = 0;
  /** Global indices of the exact frames the timeline position calls for. */
  let wanted: number[] = [0];
  /** Shot the timeline is in, and the shot whose frame is on the canvas. */
  let targetShot = 0;
  let drawnShot = -1;

  const bridges = reel.bridges.map((bridge) => {
    const toShot = shotByName(bridge.to);
    return { ...bridge, fromShot: shotByName(bridge.from), toShot, start: toShot.start - bridge.halfWidth };
  });

  /** The decode window of `rung` around the frame in view, its larger side in the direction of travel. */
  const inWindow = (g: number, rung: number, margin = 0) => {
    const { ahead, behind } = windows[rung];
    const backward = velocity < 0;
    return g >= center - (backward ? ahead : behind) - margin && g <= center + (backward ? behind : ahead) + margin;
  };

  const moveWindow = (g: number) => {
    if (g === center) return;
    const now = performance.now();
    const dt = now - centerAt;
    // Velocity from consecutive moves. A pause resets it, and so does a jump (a nav link, a
    // cut into another shot): the film lands somewhere new rather than travelling there.
    const step = g - center;
    velocity = dt > 150 || Math.abs(step) > TELEPORT_FRAMES ? 0 : velocity * 0.6 + (step / Math.max(1, dt)) * 0.4;
    center = g;
    centerAt = now;
    for (let i = 0; i < totalFrames; i++) {
      // A frame outside its rung's window is dropped; a lower rung refills it if it's still near.
      if (quality[i] && !inWindow(i, quality[i] - 1, EVICT_MARGIN)) {
        bitmaps[i]!.close();
        bitmaps[i] = undefined;
        quality[i] = 0;
      }
    }
    pumpDecode();
  };

  /** Frames of at least `min` quality at or below and at or above `index` within `shot` (-1 when none). */
  const bracketFrames = (shot: Shot, index: number, min: number) => {
    let below = -1;
    for (let i = index; i >= 0; i--) {
      if (quality[shot.offset + i] >= min) {
        below = i;
        break;
      }
    }
    let above = -1;
    for (let i = index; i < shot.frameCount; i++) {
      if (quality[shot.offset + i] >= min) {
        above = i;
        break;
      }
    }
    return { below, above };
  };

  /** The closer of a bracket's two frames to `index` (-1 when neither exists). */
  const closer = ({ below, above }: { below: number; above: number }, index: number) =>
    above < 0 || (below >= 0 && index - below <= above - index) ? below : above;

  /**
   * Frame to show for `index` within `shot`: from the top rung down, the closest frame of that
   * quality or better within the rung's reach; else the closest decoded frame of any quality, so
   * a frame still in flight never blanks the canvas.
   */
  const nearestFrame = (shot: Shot, index: number) => {
    for (let q = TOP; q > 1; q--) {
      const reach = ladder[q - 1].reach!;
      const frame = closer(bracketFrames(shot, index, q), index);
      if (frame >= 0 && Math.abs(frame - index) <= (moving ? reach.moving : reach.rest)) return frame;
    }
    return closer(bracketFrames(shot, index, 1), index);
  };

  const draw = () => {
    raf = null;
    if (!width || !height) return;
    const p = Math.min(timelineEnd, Math.max(0, t));
    targetShot = shotIndexAt(p);
    const shot = shots[targetShot];
    moveWindow(shot.offset + frameIndexAt(shot, p));
    const bridge = bridges.find((b) => p > b.start && p < b.start + 2 * b.halfWidth);

    if (!bridge) {
      // One whole frame at a time, never a blend of two: a cross-fade between frames of a moving
      // subject reads as a soft double image. The glide (see Film) keeps the stepping fine-grained.
      let index = frameIndexAt(shot, p);
      // At rest, hold the frame already on screen when it's within reach of the exact one: the
      // sharper copies load for it, so coming to rest changes only the detail. Stepping to the exact
      // frame once its copy arrived would make the film move on by itself after the scroll stopped.
      const held = shownFrame - shot.offset;
      if (!moving && held >= 0 && held < shot.frameCount && Math.abs(held - index) <= REST_HOLD_FRAMES) index = held;
      wanted = [shot.offset + index];
      // The resting frame's sharpest copy, prepared during the glide, joins the decoded frames.
      if (!moving && early && early.g === wanted[0]) {
        if (quality[early.g] < TOP) {
          bitmaps[early.g]?.close();
          bitmaps[early.g] = early.bitmap;
          quality[early.g] = TOP;
        } else early.bitmap.close();
        early = null;
      }
      const frame = nearestFrame(shot, index);
      // Nothing decoded for this shot yet: keep whatever is on screen.
      if (frame < 0) return;
      const g = shot.offset + frame;
      const key = `${g}.${quality[g]}`;
      if (key === lastKey) return;
      lastKey = key;
      drawnShot = targetShot;
      const sharper = !moving && g === shownFrame && quality[g] > shownQuality && !reduceMotion.matches;
      shownFrame = g;
      shownQuality = quality[g];
      cancelSharpen();
      if (sharper) sharpen(g);
      else drawCover(ctx, bitmaps[g]!, width, height);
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
    shownFrame = -1;
    cancelSharpen();
    if (a >= 0) drawCover(ctx, bitmaps[ga]!, width, height);
    if (b >= 0) drawCover(ctx, bitmaps[gb]!, width, height, a >= 0 ? smoothstep(k) : 1);
    if (bridge.maxDarkness > 0) {
      ctx.fillStyle = `rgba(${BRIDGE_RGB}, ${bridge.maxDarkness * Math.sin(Math.PI * k)})`;
      ctx.fillRect(0, 0, width, height);
    }
  };

  /**
   * Eases a sharper copy of the frame on screen in over SHARPEN_MS: swapped at once, the jump in
   * detail reads as the picture jumping. Both copies show the same moment, so this is no blend of
   * two frames. Each step paints the copy over the canvas at the opacity that brings its total
   * share to the eased amount, so the softer copy needn't be kept.
   */
  const sharpen = (g: number) => {
    const start = performance.now();
    let share = 0;
    const step = () => {
      const bitmap = bitmaps[g];
      // Evicted mid-way: the next draw repaints whole.
      if (!bitmap) {
        sharpening = null;
        return;
      }
      const next = smoothstep(Math.min(1, (performance.now() - start) / SHARPEN_MS));
      drawCover(ctx, bitmap, width, height, next >= 1 ? 1 : (next - share) / (1 - share));
      share = next;
      sharpening = next < 1 ? requestAnimationFrame(step) : null;
    };
    sharpening = requestAnimationFrame(step);
  };

  const cancelSharpen = () => {
    if (sharpening !== null) cancelAnimationFrame(sharpening);
    sharpening = null;
  };

  const scheduleDraw = () => {
    if (raf === null) raf = requestAnimationFrame(draw);
  };

  /**
   * Next frame to decode on `rung`, nearest first from where the film will be once it's decoded:
   * DECODE_LEAD_MS of travel ahead of the frame in view. In a fast scroll, a frame decoded for the
   * spot in view would already be behind the film when ready; one decoded for where it's heading
   * arrives just in time. At low speed that's the exact frame in view.
   */
  const nextDecode = (rung: number) => {
    // A rung shown only at rest decodes only at rest: mid-scroll its frames would never be drawn.
    if (moving && ladder[rung].reach && ladder[rung].reach!.moving < 0) return -1;
    const decodable = (g: number) => g >= 0 && g < totalFrames && !decoding[g] && quality[g] <= rung && blobs[rung][g] !== undefined;
    const { ahead, behind } = windows[rung];
    // At rest the film isn't heading anywhere, whatever speed it last had.
    const lead = moving ? Math.min(ahead - 1, Math.round(Math.abs(velocity) * DECODE_LEAD_MS)) : 0;
    if (lead < 2) for (const g of wanted) if (decodable(g)) return g;
    // Positions in the direction of travel: outwards from `lead`, ahead of it and back towards (and past) the frame in view.
    const dir = velocity < 0 ? -1 : 1;
    for (let k = 0; ; k++) {
      const further = lead + k;
      const nearer = lead - 1 - k;
      if (further > ahead && nearer < -behind) return -1;
      if (further <= ahead && decodable(center + dir * further)) return center + dir * further;
      if (nearer >= -behind && decodable(center + dir * nearer)) return center + dir * nearer;
    }
  };

  const decode = (g: number, rung: number) => {
    activeDecodes[rung] += 1;
    decoding[g] = 1;
    decoder
      .decode(blobs[rung][g]!)
      .then(
        (bitmap) => {
          if (cancelled || !inWindow(g, rung, EVICT_MARGIN) || quality[g] > rung) {
            bitmap.close();
            return;
          }
          bitmaps[g]?.close();
          bitmaps[g] = bitmap;
          quality[g] = rung + 1;
          // Repaint for the exact frames in view (including a sharper copy of one on screen), or for
          // the first frame of a shot the canvas hasn't shown yet. Never for a merely closer frame:
          // that would make the film creep forward with nobody scrolling.
          if (wanted.includes(g) || (drawnShot !== targetShot && shotOf[g] === targetShot)) scheduleDraw();
        },
        // Undecodable frame: drop it so it isn't retried; another rung or a neighbour stands in.
        () => {
          blobs[rung][g] = undefined;
        },
      )
      .finally(() => {
        activeDecodes[rung] -= 1;
        decoding[g] = 0;
        pumpDecode();
      });
  };

  const pumpDecode = () => {
    // Bottom rung first: it's quick, and guarantees a frame wherever the sharper ones haven't caught up.
    for (const r of RUNGS) {
      while (!cancelled && activeDecodes[r] < ladder[r].decoders) {
        const g = nextDecode(r);
        if (g < 0) break;
        decode(g, r);
      }
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    // Never render more pixels than the sharpest frames carry: `cover` is CSS px per frame px.
    const top = ladder[TOP - 1];
    const cover = Math.max(width / top.width, height / top.height);
    const scale = Math.max(1, Math.min(window.devicePixelRatio || 1, MAX_DPR, 1 / cover));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    // Resizing resets the context; restore the CSS-pixel transform and smoothing.
    // Default (bilinear) quality: 'high' is markedly slower per draw on mobile Safari.
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    lastKey = '';
    draw();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const fetchFrame = (g: number, rung: number): Promise<void> => {
    if (requested[rung][g]) return Promise.resolve();
    requested[rung][g] = 1;
    const shot = shots[shotOf[g]];
    return fetch(frameUrl(reel.frameBase, ladder[rung].root, shot.name, g - shot.offset))
      .then((res) => (res.ok ? res.blob() : undefined))
      .then(
        (blob) => {
          if (cancelled || !blob) return;
          blobs[rung][g] = blob;
          if (inWindow(g, rung) || wanted.includes(g)) pumpDecode();
          if (g === heading) prepareHeading();
        },
        // Network failure: another rung or a neighbouring frame stands in.
        () => undefined,
      );
  };

  /**
   * Next background download, following the load passes: within each pass's reach of the frame in
   * view, frames in the direction of travel first, nearest first (across cuts: the reach runs on into
   * the next shot). Mid-scroll, chasing the exact frames instead would spend the bandwidth on frames
   * already scrolled past. Null once everything in reach is requested.
   */
  const nextFetch = (): [number, number] | null => {
    const p = Math.min(timelineEnd, Math.max(0, t));
    const shot = shots[shotIndexAt(p)];
    const here = shot.offset + frameIndexAt(shot, p);
    const dir = velocity < 0 ? -1 : 1;
    for (const { rung, step, ahead, behind } of passes) {
      // Every `step`th frame of its own shot, so each shot's coarse frames start at its first one.
      const due = (g: number) => g >= 0 && g < totalFrames && !requested[rung][g] && (g - shots[shotOf[g]].offset) % step === 0;
      for (let k = 0; k <= ahead; k++) if (due(here + dir * k)) return [here + dir * k, rung];
      for (let k = 1; k <= behind; k++) if (due(here - dir * k)) return [here - dir * k, rung];
    }
    return null;
  };

  /** Keeps LOAD_CONCURRENCY background downloads in flight, choosing each next frame as a slot frees up. */
  let inFlight = 0;
  const start = (g: number, rung: number) => {
    inFlight += 1;
    void fetchFrame(g, rung).then(() => {
      inFlight -= 1;
      pump();
    });
  };
  const pump = () => {
    if (cancelled) return;
    // At rest the frame in view loads at once on every rung, bottom up, past the concurrency cap:
    // the screen settles on its sharpest copy without queueing behind background downloads.
    if (!moving) for (const r of RUNGS) for (const g of wanted) if (!requested[r][g]) start(g, r);
    while (inFlight < LOAD_CONCURRENCY) {
      const next = nextFetch();
      if (!next) return;
      start(...next);
    }
  };

  // Opening: every PRIORITY_LO_STEP-th bottom-rung frame of the first shot plus its first frame at
  // the top rung, decoded, before the loading screen lifts: the opening scrub works at once and the
  // first frame is as sharp as it gets.
  const priority = shotByName(reel.priority);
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
  Promise.all([counted(fetchFrame(first, TOP - 1)), ...priorityLo.map((g) => counted(fetchFrame(g, 0)))]).then(async () => {
    if (cancelled) return;
    const rung = blobs[TOP - 1][first] ? TOP - 1 : 0;
    const blob = blobs[rung][first];
    if (blob && !quality[first]) {
      decoding[first] = 1;
      try {
        bitmaps[first] = await decoder.decode(blob);
        quality[first] = rung + 1;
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

  /** Global frame the film rests on at timeline position `p` (-1 inside a cut bridge). */
  const restingFrame = (p: number) => {
    if (bridges.some((b) => p > b.start && p < b.start + 2 * b.halfWidth)) return -1;
    const shot = shots[shotIndexAt(p)];
    return shot.offset + frameIndexAt(shot, p);
  };

  /**
   * Mid-glide, once the frame the film is heading to stays put: loads and decodes its rest-only
   * copy, so the film can sharpen as soon as it stops instead of starting to load then.
   */
  const prepareHeading = () => {
    const g = heading;
    const top = TOP - 1;
    if (!restOnlyTop || !moving || g < 0 || performance.now() - headingSince < HEADING_STABLE_MS) return;
    if (quality[g] === TOP || early?.g === g || decoding[g]) return;
    if (!requested[top][g]) {
      start(g, top);
      return;
    }
    const blob = blobs[top][g];
    // Still downloading: its arrival calls back here.
    if (!blob) return;
    decoding[g] = 1;
    decoder
      .decode(blob)
      .then(
        (bitmap) => {
          if (cancelled || (g !== heading && !wanted.includes(g))) {
            bitmap.close();
            return;
          }
          early?.bitmap.close();
          early = { g, bitmap };
          if (!moving) scheduleDraw();
        },
        () => undefined,
      )
      .finally(() => {
        decoding[g] = 0;
      });
  };

  return {
    render(nextT, nextMoving, restT) {
      t = nextT;
      moving = nextMoving;
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      draw();
      if (streaming) {
        const g = restingFrame(Math.min(timelineEnd, Math.max(0, restT)));
        if (g !== heading) {
          heading = g;
          headingSince = performance.now();
        }
        prepareHeading();
        // The film moved: frames come into the load passes' reach. At rest the frame in view also
        // loads and decodes ahead of everything else (a rung shown only at rest decodes now).
        pump();
        if (!moving) pumpDecode();
      }
    },
    destroy() {
      cancelled = true;
      resizeObserver.disconnect();
      if (raf !== null) cancelAnimationFrame(raf);
      cancelSharpen();
      for (const bitmap of bitmaps) bitmap?.close();
      early?.bitmap.close();
      decoder.destroy();
    },
  };
}
