'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATCH_UP_SNAP_PX, SCROLL_CATCH_UP_MS, SCROLL_SNAP_VIEWPORTS, type Reel } from '@/lib/sequenceConfig';
import { filmKeyframes, timelineAt, type FilmKeyframe, type FilmMarker } from '@/lib/filmScroll';
import { createFilmEngine } from './filmEngine';
import { Timecode, type TimelineSubscribe } from './Timecode';

/** Pause after the film lands before it counts as at rest (its exact sharp frame then loads first). */
const SETTLE_MS = 80;

const FilmContext = createContext<{ reel: Reel; subscribe: TimelineSubscribe } | null>(null);

/** The film the content scrolls over, and a subscription to its timeline position; null outside a film. */
export function useFilm() {
  return useContext(FilmContext);
}

/**
 * A page's film, playing `reel`: a pinned full-screen canvas the page content scrolls over natively.
 * Text moves with the scroll exactly (compositor scrolling, no script in the way); the canvas
 * follows the scroll position, its pace set by the chapter markers in the content (see filmScroll).
 */
export function Film({ reel, children }: { reel: Reel; children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listeners = useRef(new Set<(t: number) => void>());
  /** Timeline position on screen, replayed to new listeners so they start from where the film is. */
  const lastT = useRef<number | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);

  const subscribe = useCallback((listener: (t: number) => void) => {
    listeners.current.add(listener);
    if (lastT.current !== null) listener(lastT.current);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);
  const film = useMemo(() => ({ reel, subscribe }), [reel, subscribe]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !stage || !canvas) return;
    const engine = createFilmEngine(canvas, reel, { onProgress: setLoaded, onReady: () => setReady(true) });
    if (!engine) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let keyframes: FilmKeyframe[] = [{ y: 0, t: 0 }];
    let top = 0;
    let end = 0;
    let viewport = 1;
    /** Scroll offset into the film, and the offset the film currently shows (eased towards it). */
    let target = 0;
    let shown = 0;
    let raf = 0;
    let lastFrame = 0;
    let settleTimer = 0;

    const show = (moving: boolean) => {
      const t = timelineAt(keyframes, shown);
      engine.render(t, moving, moving ? timelineAt(keyframes, target) : t);
      lastT.current = t;
      listeners.current.forEach((listener) => listener(t));
    };

    const frame = (now: number) => {
      raf = 0;
      // Read in the frame itself: scroll events can arrive in bursts, the position here is current.
      target = Math.min(end, Math.max(0, window.scrollY - top));
      const dt = lastFrame ? Math.min(now - lastFrame, 64) : 16;
      lastFrame = now;
      const gap = target - shown;
      if (reduceMotion.matches || Math.abs(gap) < CATCH_UP_SNAP_PX || Math.abs(gap) > SCROLL_SNAP_VIEWPORTS * viewport) shown = target;
      else shown += gap * (1 - Math.exp(-dt / SCROLL_CATCH_UP_MS));
      show(true);
      if (shown !== target) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastFrame = 0;
      settleTimer = window.setTimeout(() => show(false), SETTLE_MS);
    };

    const kick = () => {
      if (raf) return;
      window.clearTimeout(settleTimer);
      raf = requestAnimationFrame(frame);
    };

    // Layout reads happen here only (load, resize, content reflow), never per scroll frame.
    const measure = () => {
      const rootTop = root.getBoundingClientRect().top;
      top = rootTop + window.scrollY;
      viewport = stage.offsetHeight;
      end = Math.max(0, root.offsetHeight - viewport);
      const markers = Array.from(root.querySelectorAll<HTMLElement>('[data-film-cut], [data-film-t]'), (el): FilmMarker => {
        const y = el.getBoundingClientRect().top - rootTop;
        const { filmCut, filmT } = el.dataset;
        return filmCut ? { y, cut: filmCut } : { y, t: Number(filmT) };
      });
      keyframes = filmKeyframes(markers, end, viewport, reel);
      // A new layout maps the same scroll position to a new place in the film: go there directly.
      target = shown = Math.min(end, Math.max(0, window.scrollY - top));
      show(false);
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root);
    resizeObserver.observe(stage);
    window.addEventListener('scroll', kick, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', kick);
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      engine.destroy();
    };
  }, [reel]);

  return (
    <>
      <div ref={rootRef} className="film" data-reel={reel.id} data-ready={ready ? '' : undefined}>
        <div ref={stageRef} aria-hidden="true" className="film-stage">
          <canvas ref={canvasRef} className="film-canvas" />
          <div className="film-scrim-top" />
          <Timecode reel={reel} subscribe={subscribe} />
        </div>
        <div className="film-flow">
          <FilmContext.Provider value={film}>{children}</FilmContext.Provider>
        </div>
      </div>

      {!loaderGone && (
        <div
          data-film-loader=""
          className={`fixed inset-0 z-[70] flex items-center justify-center bg-[#242633] transition-opacity duration-[600ms] ease-custom ${
            ready ? 'pointer-events-none opacity-0' : ''
          }`}
          // Only the loader's own fade: the progress bar's transitions bubble up here too.
          onTransitionEnd={(event) => ready && event.target === event.currentTarget && setLoaderGone(true)}
        >
          <div
            role="progressbar"
            aria-label="Loading"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(loaded * 100)}
            className="w-[min(260px,60vw)]"
          >
            <p className="display mb-4 text-[22px] italic text-[var(--linen-dim)]">Gal Moussan</p>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full origin-left bg-[var(--amber)] transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${loaded})` }}
              />
            </div>
          </div>
        </div>
      )}
      <noscript>
        <style>{'[data-film-loader]{display:none!important}'}</style>
      </noscript>
    </>
  );
}
