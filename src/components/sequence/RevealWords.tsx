import { Fragment } from 'react';

interface RevealWordsProps {
  text: string;
  /**
   * `scroll`: each word rises out of its mask as it scrolls into view (CSS scroll-driven, no script).
   * `load`: the words rise once the film is ready (the hero, on screen from the start).
   */
  mode?: 'scroll' | 'load';
  /** Index of the word after which the line breaks from md up. */
  breakAfter?: number;
}

/**
 * Headline whose words rise out of a mask one after another. Pure CSS: the browser runs it on the
 * compositor, so it never costs a scrolling frame. Screen readers get the text once, as a string.
 */
export function RevealWords({ text, mode = 'scroll', breakAfter }: RevealWordsProps) {
  const words = text.split(' ');
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && breakAfter === i - 1 && <br className="hidden md:block" />}
            {i > 0 && ' '}
            <span className="reveal-mask">
              <span className={mode === 'load' ? 'load-word' : 'reveal-word'} style={{ '--i': i } as React.CSSProperties}>
                {word}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
