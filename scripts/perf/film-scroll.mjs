#!/usr/bin/env node
/**
 * Home film scroll test: drives the page in a real, visible browser window (real GPU, real display
 * refresh rate) the way people scroll, and reports what they would see.
 *
 *   node scripts/perf/film-scroll.mjs [url] [--browser chrome|safari] [--device mbp14,desktop1080,phone]
 *                                     [--scenarios read,wheel,...] [--repeat 3] [--cpu 4] [--net 50]
 *                                     [--session] [--filmstrip] [--headless]
 *
 * url defaults to https://www.galmoussan.com/. Results go to perf-results/<timestamp>/:
 * report.md (the summary, worst case across --repeat runs, plus every run), results.json, and with
 * --filmstrip, for every failed Chrome scenario, what the screen showed around its worst stall
 * (capturing every frame loads Chrome, so it's off by default). `safari` is Playwright's WebKit
 * (Safari's engine). For a Chrome stall the report names the browser's longest tasks during it.
 *
 * Measured per scenario (all while the page is scrolling):
 *   - screen stalls: gaps between frames that reached the screen (Chrome: its own frame pipeline
 *     trace; Safari: animation frames). A gap means the whole page froze, text included.
 *   - film stuck: the scroll position kept changing but the canvas wasn't redrawn.
 *   - main-thread work: long animation frames (> 50 ms), with the scripts that caused them.
 *   - film lag: frames between what the scroll position calls for and what the canvas shows.
 *   - sharpness: share of time each frame tier (folder) was on screen.
 *   - memory: peak resident memory of all browser processes (decoded frames live in the GPU and
 *     renderer processes, not in the JS heap).
 *
 * --session runs every scenario in one page, one after another, like a visitor who keeps
 * scrolling (memory builds up); without it each scenario gets a fresh browser.
 */
import { execSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, webkit } from '@playwright/test';

const DEVICES = {
  mbp14: { viewport: { width: 1512, height: 982 }, deviceScaleFactor: 2, label: 'MacBook Pro 14" (uhd frames)' },
  desktop1080: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, label: '1080p monitor' },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, label: 'Phone' },
};

/** Pass/fail thresholds. */
const LIMITS = {
  /** No presented-frame gap longer than this while scrolling (ms). */
  stallMs: 100,
  /** The canvas never goes this long without a redraw while the film should be moving (ms). */
  stuckMs: 150,
  /** Film lag, 95th percentile, in frames. */
  lagP95: 6,
};

const SCENARIOS = {
  read: { label: 'Reading pace (wheel notches, pauses)', run: (s) => s.wheel({ step: 100, gap: 70, burst: 6, pause: 600 }) },
  wheel: { label: 'Brisk mouse wheel (~1.4k px/s)', run: (s) => s.wheel({ step: 100, gap: 70 }) },
  wheelFast: { label: 'Fast mouse wheel (~6k px/s)', run: (s) => s.wheel({ step: 100, gap: 16 }) },
  trackpad: { label: 'Trackpad swipe (1.5k px/s)', run: (s) => s.gesture({ speed: 1500 }) },
  fling: { label: 'Trackpad fling (6k px/s + momentum)', run: (s) => s.gesture({ speed: 6000, fling: true }) },
  // Stress test: no browser can decode frames at this pace, so the film may trail; it must not freeze.
  flick: { label: 'Hard flicks (1000px jumps, ~30k px/s; stress)', limits: { lagP95: Infinity }, run: (s) => s.wheel({ step: 1000, gap: 33 }) },
  scrub: { label: 'Scrub back and forth fast', run: (s) => s.scrub() },
  jumps: { label: 'Nav jumps (About, Work, Contact, top)', run: (s) => s.jumps() },
};

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args[i + 1];
};
const url = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--')) ?? 'https://www.galmoussan.com/';
const devices = opt('device', 'mbp14').split(',');
const scenarioNames = opt('scenarios', Object.keys(SCENARIOS).join(',')).split(',');
const cpu = Number(opt('cpu', 1));
const net = opt('net', null);
const session = args.includes('--session');
const headless = args.includes('--headless');
const browserName = opt('browser', 'chrome');
const filmstrips = args.includes('--filmstrip');
const repeat = Math.max(1, Number(opt('repeat', 1)));

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outDir = join(process.cwd(), 'perf-results', stamp);
mkdirSync(outDir, { recursive: true });

/** Installed before any page script: records every canvas draw, every animation frame and long frames. */
function instrument() {
  const OFFSETS = { sunglasses: 0, sitting: 190, zoom: 380, explode: 570, fire: 713 };
  const log = (window.__film = { frames: [], draws: [], loafs: [], inputs: [] });
  const blob = Response.prototype.blob;
  Response.prototype.blob = function () {
    const u = this.url;
    return blob.call(this).then((b) => ((b.__url = u), b));
  };
  const cib = window.createImageBitmap;
  window.createImageBitmap = function (src, ...rest) {
    return cib.call(window, src, ...rest).then((bmp) => ((bmp.__url = src && src.__url), bmp));
  };
  // Frames decoded in workers: remember which blob each job carried, tag the bitmap that comes back.
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(...a) {
      super(...a);
      const urls = new Map();
      this.__urls = urls;
      this.addEventListener('message', (e) => {
        if (e.data && e.data.bitmap) e.data.bitmap.__url = urls.get(e.data.id);
        urls.delete(e.data && e.data.id);
      });
    }
    postMessage(message, ...rest) {
      if (message && message.blob) this.__urls.set(message.id, message.blob.__url);
      return super.postMessage(message, ...rest);
    }
  };
  let last = { g: -1, root: '' };
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...rest) {
    const start = performance.now();
    const result = draw.call(this, img, ...rest);
    const ms = performance.now() - start;
    const m = /\/(sequence[a-z-]*)\/(\w+)\/frame_(\d+)/.exec(img.__url || '');
    if (m && this.globalAlpha === 1) {
      last = { g: OFFSETS[m[2]] + Number(m[3]) - 1, root: m[1] };
      log.draws.push({ t: start, g: last.g, ms });
    } else if (ms > 8) log.draws.push({ t: start, g: -1, ms });
    return result;
  };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.duration < 50) continue;
        const scripts = (e.scripts || []).map((s) => `${s.sourceFunctionName || s.invoker || '?'} ${Math.round(s.duration)}ms`).slice(0, 3);
        const end = e.startTime + e.duration;
        // Where the frame's time went: scripts, then style/layout, then paint/commit.
        const phases = e.renderStart
          ? `script ${Math.round(e.renderStart - e.startTime)}ms, style+layout ${Math.round((e.styleAndLayoutStart || end) - e.renderStart)}ms, paint ${Math.round(end - (e.styleAndLayoutStart || end))}ms`
          : '';
        log.loafs.push({ t: e.startTime, d: Math.round(e.duration), blocking: Math.round(e.blockingDuration || 0), scripts, phases });
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  } catch {
    /* LoAF unsupported */
  }
  // Scroll input as the OS stamped it: the visitor was scrolling then, whether or not the page kept up.
  for (const type of ['wheel', 'touchmove']) addEventListener(type, (e) => log.inputs.push(e.timeStamp), { capture: true, passive: true });
  const timecode = () => {
    const el = document.querySelector('.timecode span.tabular-nums');
    const m = el && /(\d+):(\d+):(\d+)/.exec(el.textContent);
    return m ? (Number(m[1]) * 60 + Number(m[2])) * 24 + Number(m[3]) : -1;
  };
  const tick = (t) => {
    log.frames.push({ t, y: window.scrollY, want: timecode(), drawn: last.g, root: last.root });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Resident memory (MB) of every browser process whose command line contains `marker`. */
function browserMemoryMB(marker) {
  try {
    const out = execSync(`ps -axo rss=,command= | grep -F -- "${marker}" | grep -v grep`, { encoding: 'utf8' });
    return Math.round(out.split('\n').reduce((sum, line) => sum + (parseInt(line, 10) || 0), 0) / 1024);
  } catch {
    return 0;
  }
}

const quantile = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : 0);

async function openPage(deviceName) {
  const profile = mkdtempSync(join(tmpdir(), 'film-perf-'));
  const device = DEVICES[deviceName];
  const options = {
    headless,
    viewport: device.viewport,
    deviceScaleFactor: device.deviceScaleFactor,
    hasTouch: device.hasTouch,
    isMobile: browserName === 'chrome' ? device.isMobile : undefined,
  };
  const context = browserName === 'safari'
    ? await webkit.launchPersistentContext(profile, options)
    : await chromium.launchPersistentContext(profile, { ...options, channel: 'chrome' });
  // Chrome's processes carry the profile path; WebKit's carry the Playwright WebKit install path.
  const memoryMarker = browserName === 'safari' ? 'ms-playwright/webkit' : profile;
  const page = context.pages()[0] ?? (await context.newPage());
  await page.addInitScript(instrument);
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
  const cdp = browserName === 'chrome' ? await context.newCDPSession(page) : null;
  if (net && cdp) {
    const bps = (Number(net) * 1e6) / 8;
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: bps, uploadThroughput: bps / 4 });
  }
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-film-loader]', { state: 'detached', timeout: 120000 }).catch(() => {});
  const loadMs = Date.now() - t0;
  const screencast = [];
  if (cdp) {
    if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  if (cdp && filmstrips) {
    // Presented frames as images, for the filmstrip of a failed scenario.
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      screencast.push({ t: metadata.timestamp * 1000, data });
      if (screencast.length > 4000) screencast[screencast.length - 4000].data = null;
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 40, maxWidth: 640, maxHeight: 640, everyNthFrame: 1 });
  }
  return { context, page, cdp, profile, memoryMarker, device, loadMs, screencast };
}

function driver(page, cdp, device) {
  const { width, height } = device.viewport;
  const total = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const touch = Boolean(device.hasTouch);
  /** Scroll by `distance` like a trackpad: CDP's synthetic gesture in Chrome, small wheel steps elsewhere. */
  const swipe = async (distance, speed, fling) => {
    if (cdp) {
      await cdp.send('Input.synthesizeScrollGesture', {
        x: Math.round(width / 3),
        y: Math.round(height / 2),
        yDistance: -Math.round(distance),
        speed,
        gestureSourceType: touch ? 'touch' : 'mouse',
        preventFling: !fling,
      });
      return;
    }
    await page.mouse.move(width / 3, height / 2);
    const step = Math.sign(distance) * Math.max(4, speed / 60);
    for (let moved = 0; Math.abs(moved) < Math.abs(distance); moved += step) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(16);
    }
    // Momentum: decaying steps after the finger lifts.
    if (fling) for (let s = step; Math.abs(s) > 2; s *= 0.92) {
      await page.mouse.wheel(0, s);
      await page.waitForTimeout(16);
    }
  };
  return {
    async wheel({ step, gap, burst = Infinity, pause = 0 }) {
      await page.mouse.move(width / 2, height / 2);
      const end = await total();
      let n = 0;
      while ((await page.evaluate(() => scrollY)) < end - 5) {
        await page.mouse.wheel(0, step);
        await page.waitForTimeout(gap);
        if (++n % burst === 0) await page.waitForTimeout(pause);
        if (n > 4000) break;
      }
    },
    async gesture({ speed, fling = false }) {
      await swipe(await total(), speed, fling);
    },
    async scrub() {
      const end = await total();
      for (const to of [0.3, 0.1, 0.6, 0.35, 0.9, 0.5, 1].map((f) => f * end)) {
        await swipe(to - (await page.evaluate(() => scrollY)), 5000, true);
      }
    },
    async jumps() {
      for (const id of ['about', 'projects', 'contact', 'jobs', 'hero']) {
        await page.evaluate((id) => {
          window.__film.inputs.push(performance.now());
          document.getElementById(id)?.scrollIntoView();
        }, id);
        await page.waitForTimeout(900);
      }
    },
  };
}

/**
 * Frames the page's compositor presented and dropped, from Chrome's PipelineReporter trace events,
 * on the page's performance.now() clock (aligned through the console.timeStamp made at `t0`).
 */
function framesFromTrace(events, t0) {
  const mark = events.find((e) => e.name === 'TimeStamp' && e.args?.data?.message === 'film-perf-t0');
  if (!mark) return { presented: [], dropped: [] };
  const offset = mark.ts / 1000 - t0;
  const begins = new Map();
  // One entry per frame sequence number: several reporters can describe the same displayed frame.
  const presented = new Map();
  const dropped = [];
  for (const e of events) {
    if (e.name !== 'PipelineReporter' || e.pid !== mark.pid) continue;
    const key = e.id2?.local ?? e.id;
    if (e.ph === 'b') begins.set(key, e.args?.frame_reporter);
    else if (e.ph === 'e' && begins.has(key)) {
      const reporter = begins.get(key);
      begins.delete(key);
      const t = e.ts / 1000 - offset;
      if (reporter?.state === 'STATE_PRESENTED_ALL' || reporter?.state === 'STATE_PRESENTED_PARTIAL') {
        if (!presented.has(reporter.frame_sequence)) presented.set(reporter.frame_sequence, t);
      } else if (reporter?.state === 'STATE_DROPPED' && reporter.affects_smoothness) dropped.push(t);
    }
  }
  // Long slices on any thread of any Chrome process: what the browser was busy with during a stall.
  const processNames = new Map(events.filter((e) => e.name === 'process_name').map((e) => [e.pid, e.args?.name]));
  const threadNames = new Map(events.filter((e) => e.name === 'thread_name').map((e) => [`${e.pid}:${e.tid}`, e.args?.name]));
  const slices = events
    .filter((e) => e.ph === 'X' && e.dur > 20000)
    .map((e) => ({
      t: e.ts / 1000 - offset,
      ms: Math.round(e.dur / 1000),
      what: `${e.name} [${processNames.get(e.pid) ?? e.pid} / ${threadNames.get(`${e.pid}:${e.tid}`) ?? e.tid}]`,
    }));
  return { presented: [...presented.values()].sort((a, b) => a - b), dropped, slices };
}

function analyse(name, frames, draws, loafs, inputs, trace, t0, t1) {
  const f = frames.filter((x) => x.t >= t0 && x.t <= t1);
  // Moments the page was scrolling (scroll position changed since the previous animation frame).
  const moving = f.filter((x, i) => i > 0 && x.y !== f[i - 1].y);
  const scrollStart = moving[0]?.t ?? t0;
  const scrollEnd = moving.at(-1)?.t ?? t1;
  const deltas = f.slice(1).map((x, i) => x.t - f[i].t).sort((a, b) => a - b);

  // The page's animation frames that took long while it scrolled.
  const rafStalls = f
    .slice(1)
    .map((x, i) => ({ at: f[i].t, ms: Math.round(x.t - f[i].t), moved: x.y !== f[i].y }))
    .filter((s) => s.moved)
    .sort((a, b) => b.ms - a.ms);
  // Screen stalls: the visitor asked for a scroll (an input event, or the page's scroll position
  // moved) and the screen showed nothing new for this long; the whole page frozen, text included.
  // Timed from the first ask inside a gap between presented frames, so an idle page before an
  // instant jump doesn't count. Without Chrome's trace (Safari), the page's animation frames stand
  // in: they stop too when the page freezes.
  const yAt = (t, after) => (after ? f.find((x) => x.t >= t) : f.filter((x) => x.t <= t).at(-1))?.y;
  const firstAsk = (from, to) => {
    const input = inputs.find((t) => t > from && t <= to);
    const move = f.find((x, i) => i > 0 && x.t > from && x.t <= to && x.y !== f[i - 1].y)?.t;
    return Math.min(input ?? Infinity, move ?? Infinity);
  };
  const shown = (trace ? trace.presented : f.map((x) => x.t)).filter((t) => t >= scrollStart - 50 && t <= scrollEnd + 50);
  const stalls = trace
    ? shown
        .slice(1)
        .map((t, i) => {
          const ask = firstAsk(shown[i], t);
          return { at: ask, ms: Math.round(t - ask), moved: ask < t && yAt(shown[i], false) !== yAt(t, true) };
        })
        .filter((s) => s.moved)
        .sort((a, b) => b.ms - a.ms)
    : rafStalls;
  const droppedWhileScrolling = trace ? trace.dropped.filter((t) => t >= scrollStart && t <= scrollEnd).length : null;

  // Film stuck: the frame the timeline calls for moves on, the canvas shows another one and isn't
  // redrawn; timed from whichever came last, the frames diverging or the last draw.
  const drawTimes = draws.map((d) => d.t).filter((t) => t >= scrollStart - 1000 && t <= scrollEnd + 400);
  const stuck = [];
  let divergedAt = null;
  for (let i = 1; i < f.length; i++) {
    const x = f[i];
    if (x.t < scrollStart || x.t > scrollEnd) continue;
    if (x.want < 0 || x.want === x.drawn) {
      divergedAt = null;
      continue;
    }
    divergedAt ??= x.t;
    if (x.want === f[i - 1].want) continue;
    const lastDraw = drawTimes.filter((t) => t <= x.t).at(-1) ?? scrollStart;
    const since = Math.max(divergedAt, lastDraw);
    stuck.push({ at: since, ms: Math.round(x.t - since), want: x.want, drawn: x.drawn });
  }
  stuck.sort((a, b) => b.ms - a.ms);

  const shotOf = (g) => [0, 190, 380, 570, 713].filter((o) => o <= g).length;
  const lag = moving.filter((x) => x.drawn >= 0 && x.want >= 0 && shotOf(x.drawn) === shotOf(x.want)).map((x) => Math.abs(x.want - x.drawn)).sort((a, b) => a - b);
  const tiers = {};
  for (const x of moving) tiers[x.root || '(none)'] = (tiers[x.root || '(none)'] || 0) + 1;
  for (const k in tiers) tiers[k] = Math.round((tiers[k] / Math.max(1, moving.length)) * 100);
  const long = loafs.filter((l) => l.t >= t0 && l.t <= t1);

  const worstStall = stalls[0]?.ms ?? 0;
  const worstStuck = stuck[0]?.ms ?? 0;
  const lagP95 = quantile(lag, 0.95);
  const limits = { ...LIMITS, ...SCENARIOS[name].limits };
  const pass = worstStall <= limits.stallMs && worstStuck <= limits.stuckMs && lagP95 <= limits.lagP95;
  return {
    name,
    pass,
    seconds: +((scrollEnd - scrollStart) / 1000).toFixed(1),
    fps: +(1000 / (quantile(deltas, 0.5) || 16.7)).toFixed(0),
    frameP99: +quantile(deltas, 0.99).toFixed(1),
    presentedFps: +(shown.length / Math.max(0.001, (scrollEnd - scrollStart) / 1000)).toFixed(0),
    droppedFrames: droppedWhileScrolling,
    worstStall,
    stallsOver100: stalls.filter((s) => s.ms > 100).length,
    worstRafStall: rafStalls[0]?.ms ?? 0,
    worstStuck,
    stuckOver150: new Set(stuck.filter((s) => s.ms > 150).map((s) => s.at)).size,
    stuckWorst: stuck[0],
    lagP50: quantile(lag, 0.5),
    lagP95,
    lagMax: lag.at(-1) ?? 0,
    longFrames: long.length,
    longFrameWorst: long.reduce((m, l) => Math.max(m, l.d), 0),
    longFrameScripts: [...new Set(long.flatMap((l) => l.scripts))].slice(0, 4),
    worstLongFrame: long.reduce((w, l) => (!w || l.d > w.d ? l : w), null),
    tiers,
    stallAt: stalls[0]?.at,
    // What the browser was doing during the worst stall: the longest overlapping trace slices
    // (Chrome) and canvas draws that took long (any browser).
    stallBusy: stalls[0]
      ? [
          ...(trace?.slices ?? []).filter((s) => s.t < stalls[0].at + stalls[0].ms && s.t + s.ms > stalls[0].at),
          ...draws.filter((d) => d.ms > 8 && d.t >= stalls[0].at && d.t <= stalls[0].at + stalls[0].ms).map((d) => ({ what: `canvas draw of frame ${d.g}`, ms: Math.round(d.ms) })),
        ]
          .sort((a, b) => b.ms - a.ms)
          .slice(0, 5)
          .map((s) => `${s.what} ${s.ms}ms`)
      : [],
    slowestDrawMs: Math.round(draws.filter((d) => d.t >= scrollStart && d.t <= scrollEnd).reduce((m, d) => Math.max(m, d.ms), 0)),
  };
}

function filmstrip(cast, at, file) {
  // The presented frames around the worst stall, as one strip (needs ffmpeg).
  const around = cast.filter((c) => c.data && Math.abs(c.t - at) < 600).slice(0, 12);
  if (around.length < 2) return null;
  const dir = mkdtempSync(join(tmpdir(), 'film-strip-'));
  around.forEach((c, i) => writeFileSync(join(dir, `${String(i).padStart(2, '0')}.jpg`), Buffer.from(c.data, 'base64')));
  try {
    execSync(`ffmpeg -v error -y -pattern_type glob -i '${dir}/*.jpg' -vf "scale=320:-2,tile=${around.length}x1" -frames:v 1 "${file}"`);
    return file;
  } catch {
    return null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const results = [];
for (const deviceName of devices) {
  let shared = null;
  for (const scenario of scenarioNames.flatMap((s) => Array(repeat).fill(s))) {
    const run = shared ?? (await openPage(deviceName));
    if (session) shared = run;
    const { page, cdp, device, profile, memoryMarker, screencast } = run;
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(session ? 800 : 2500);
    let peakMB = browserMemoryMB(memoryMarker);
    const sampler = setInterval(() => (peakMB = Math.max(peakMB, browserMemoryMB(memoryMarker))), 500);
    // Chrome's own frame pipeline trace: which frames reached the screen, which were dropped.
    const traceEvents = [];
    const onData = ({ value }) => traceEvents.push(...value);
    let traceDone = null;
    if (cdp) {
      cdp.on('Tracing.dataCollected', onData);
      traceDone = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
      await cdp.send('Tracing.start', {
        transferMode: 'ReportEvents',
        traceConfig: {
          includedCategories: ['benchmark', 'graphics.pipeline', 'devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'gpu', 'viz', 'cc', 'toplevel', '__metadata'],
        },
      });
    }
    const t0 = await page.evaluate(() => {
      console.timeStamp('film-perf-t0');
      return performance.now();
    });
    const wallT0 = Date.now();
    await SCENARIOS[scenario].run(driver(page, cdp, device));
    await page.waitForTimeout(700);
    const t1 = await page.evaluate(() => performance.now());
    clearInterval(sampler);
    if (cdp) {
      await cdp.send('Tracing.end');
      await traceDone;
      cdp.off('Tracing.dataCollected', onData);
    }
    const presented = cdp ? framesFromTrace(traceEvents, t0) : null;
    const { frames, draws, loafs, inputs } = await page.evaluate(() => window.__film);
    // Screencast timestamps are wall-clock seconds; map them onto the page's clock.
    const origin = await page.evaluate(() => performance.timeOrigin);
    const cast = screencast.map((c) => ({ ...c, t: c.t - origin }));
    const r = analyse(scenario, frames, draws, loafs, inputs, presented, t0, t1);
    r.device = deviceName;
    r.label = SCENARIOS[scenario].label;
    r.peakMemoryMB = peakMB;
    r.loadMs = run.loadMs;
    r.wallSeconds = +((Date.now() - wallT0) / 1000).toFixed(1);
    if (!r.pass && r.stallAt !== undefined && cast.length) r.filmstrip = filmstrip(cast, r.stallAt, join(outDir, `${deviceName}-${scenario}.jpg`));
    results.push(r);
    console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${deviceName.padEnd(11)} ${scenario.padEnd(9)} stall ${r.worstStall}ms (page ${r.worstRafStall}ms)  shown ${r.presentedFps}fps dropped ${r.droppedFrames}  stuck ${r.worstStuck}ms  lag p95 ${r.lagP95}  mem ${peakMB}MB  ${JSON.stringify(r.tiers)}`);
    if (!session) {
      await run.context.close();
      rmSync(profile, { recursive: true, force: true });
    }
  }
  if (shared) {
    await shared.context.close();
    rmSync(shared.profile, { recursive: true, force: true });
  }
}

const runRow = (r) =>
  `| ${r.pass ? '✅' : '❌'} | ${DEVICES[r.device].label} | ${r.label} | ${r.worstStall} ms (${r.stallsOver100}) · page ${r.worstRafStall} ms | ${r.worstStuck} ms (${r.stuckOver150}) | ${r.lagP50} / ${r.lagP95} / ${r.lagMax} | ${r.presentedFps} fps${r.droppedFrames === null ? '' : `, ${r.droppedFrames} dropped`} | ${r.longFrames}${r.longFrameWorst ? ` (≤${r.longFrameWorst} ms)` : ''} | ${Object.entries(r.tiers).map(([k, v]) => `${k.replace('sequence', 'seq')} ${v}%`).join(', ')} | ${r.peakMemoryMB} MB |`;

// One line per device and scenario across its repeated runs: what a visitor would hit at worst.
const groups = new Map();
for (const r of results) groups.set(`${r.device}|${r.name}`, [...(groups.get(`${r.device}|${r.name}`) ?? []), r]);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)];
const summaryRows = [...groups.values()].map((runs) => {
  const r = runs[0];
  const passes = runs.filter((x) => x.pass).length;
  return `| ${passes === runs.length ? '✅' : '❌'} ${passes}/${runs.length} | ${DEVICES[r.device].label} | ${r.label} | ${Math.max(...runs.map((x) => x.worstStall))} ms (median ${median(runs.map((x) => x.worstStall))}) | ${Math.max(...runs.map((x) => x.worstStuck))} ms | ${Math.max(...runs.map((x) => x.lagP95))} | ${Math.min(...runs.map((x) => x.presentedFps))} fps | ${Math.max(...runs.map((x) => x.peakMemoryMB))} MB |`;
});

const report = `# Film scroll test — ${stamp}

URL: ${url} · browser: ${browserName === 'safari' ? 'Safari engine (WebKit)' : 'Chrome'} · CPU throttle: ${cpu}x · network: ${net ? `${net} Mbps` : 'real'} · ${session ? 'one continuous session' : 'fresh browser per scenario'} · ${repeat} run(s) each · ${headless ? 'headless' : 'real browser window (GPU, display refresh rate)'}

Pass: no screen stall over ${LIMITS.stallMs} ms, film never stuck over ${LIMITS.stuckMs} ms, film lag p95 ≤ ${LIMITS.lagP95} frames.

## Summary (worst across runs)

| Pass | Device | Scenario | Worst screen stall | Worst film stuck | Film lag p95 (frames) | Lowest frame rate | Peak memory |
|---|---|---|---|---|---|---|---|
${summaryRows.join('\n')}

- **Screen stall**: no new frame reached the screen while the page scrolled: the whole page froze, text included.
- **Film stuck**: the page scrolled on but the video canvas wasn't redrawn.
- **Film lag**: frames between what the scroll position calls for and what the canvas shows.

## Every run

| | Device | Scenario | Worst screen stall (count >100ms) · worst page frame | Worst film stuck (count >150ms) | Film lag frames p50 / p95 / max | Frames shown while scrolling | Long main-thread frames | On screen while scrolling | Peak memory |
|---|---|---|---|---|---|---|---|---|---|
${results.map(runRow).join('\n')}

${results.filter((r) => r.worstLongFrame).map((r) => `- ${r.device} ${r.name}: longest main-thread frame ${r.worstLongFrame.d} ms (${r.worstLongFrame.phases || 'no breakdown'}${r.worstLongFrame.scripts.length ? `; ${r.worstLongFrame.scripts.join(', ')}` : ''})`).join('\n')}
${results.filter((r) => r.worstStall > LIMITS.stallMs && r.stallBusy.length).map((r) => `- ${r.device} ${r.name}: during the ${r.worstStall} ms stall the browser was busy with: ${r.stallBusy.join('; ')}`).join('\n')}
${results.filter((r) => r.filmstrip).map((r) => `- ${r.device} ${r.name}: frames around the worst stall: ${r.filmstrip}`).join('\n')}
`;
writeFileSync(join(outDir, 'report.md'), report);
writeFileSync(join(outDir, 'results.json'), JSON.stringify(results, null, 2));
console.log(`\n${report}\nSaved to ${outDir}`);
