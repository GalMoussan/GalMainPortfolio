import type { Reel } from '@/lib/sequenceConfig';
import { createTimeline } from '@/lib/sequenceTimeline';
import { RevealWords } from './RevealWords';

/**
 * Chapter title over the cut into `shot` of `reel`. The block is one screen tall with the title
 * centred, and marks the cut: the film reaches the shot as the block's top meets the top of the
 * viewport, i.e. with the title in the middle of the screen, at the darkest point of the dissolve.
 */
export function ChapterTitle({ reel, shot }: { reel: Reel; shot: string }) {
  const { shots, shotByName } = createTimeline(reel);
  const chapter = String(shots.indexOf(shotByName(shot)) + 1).padStart(2, '0');
  return (
    // Decorative: the timecode and section headings already carry the structure.
    <div data-film-cut={shot} aria-hidden="true" className="chapter-title">
      <div className="chapter-title-scrim" />
      <div className="chapter-title-copy relative">
        <p className="eyebrow reveal m-0">Chapter {chapter}</p>
        <p className="display m-0 mt-3 text-[clamp(48px,6.5vw,104px)] italic leading-[1] tracking-[-0.03em]">
          <RevealWords text={reel.chapterTitles[shot]} />
        </p>
      </div>
    </div>
  );
}
