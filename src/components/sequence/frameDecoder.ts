/**
 * Decodes film frames in Web Workers and hands the bitmaps back without a copy (transferred).
 * Safari decodes createImageBitmap(blob) on the calling thread: a 1080p frame took ~12 ms of the
 * page's main thread, a 4K frame ~40 ms, enough to freeze scrolling. Off the main thread it costs
 * the page nothing in any browser. Falls back to the main thread where workers aren't available.
 */
const WORKER_SOURCE = `onmessage = (event) => {
  const { id, blob } = event.data;
  createImageBitmap(blob).then(
    (bitmap) => postMessage({ id, bitmap }, [bitmap]),
    () => postMessage({ id }),
  );
};`;

export interface FrameDecoder {
  decode(blob: Blob): Promise<ImageBitmap>;
  destroy(): void;
}

export function createFrameDecoder(size: number): FrameDecoder {
  const pending = new Map<number, { resolve(bitmap: ImageBitmap): void; reject(error: Error): void; worker: number }>();
  const busy: number[] = [];
  let workers: Worker[] = [];
  let url = '';
  try {
    url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
    workers = Array.from({ length: size }, (_, w) => {
      const worker = new Worker(url);
      busy[w] = 0;
      worker.onmessage = ({ data }: MessageEvent<{ id: number; bitmap?: ImageBitmap }>) => {
        const job = pending.get(data.id);
        if (!job) {
          data.bitmap?.close();
          return;
        }
        pending.delete(data.id);
        busy[job.worker] -= 1;
        if (data.bitmap) job.resolve(data.bitmap);
        else job.reject(new Error('Undecodable frame'));
      };
      return worker;
    });
  } catch {
    workers = [];
  }

  let nextId = 0;
  return {
    decode(blob) {
      if (!workers.length) return createImageBitmap(blob);
      // The least busy worker takes the job.
      let w = 0;
      for (let i = 1; i < workers.length; i++) if (busy[i] < busy[w]) w = i;
      const id = nextId++;
      busy[w] += 1;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject, worker: w });
        workers[w].postMessage({ id, blob });
      });
    },
    destroy() {
      for (const worker of workers) worker.terminate();
      if (url) URL.revokeObjectURL(url);
      pending.forEach((job) => job.reject(new Error('Decoder destroyed')));
      pending.clear();
    },
  };
}
