import { describe, expect, it } from 'vitest';
import { SERVICES_REEL } from '@/lib/sequenceConfig';
import { createTimeline } from '@/lib/sequenceTimeline';
import type { StatusBeat } from '../../_content/status';
import { statusBeats } from '../../_content/status';
import { statusAt } from '../status';

const timeline = createTimeline(SERVICES_REEL);

const beats: StatusBeat[] = [
  { shot: 'plan', from: 0, text: 'sketching', byPain: { leads: 'sketching your leads' } },
  { shot: 'plan', from: 0.5, text: 'drawing agents' },
  { shot: 'code', from: 0, text: 'coding', byPain: { devs: 'writing rules' } },
  { shot: 'shipped', from: 0.6, text: 'on the phone' },
];

describe('statusAt', () => {
  it('follows the beats through a shot', () => {
    expect(statusAt(timeline, beats, 0, null)).toBe('sketching');
    expect(statusAt(timeline, beats, 0.099, null)).toBe('sketching');
    expect(statusAt(timeline, beats, 0.1, null)).toBe('drawing agents');
    // The next shot starts over with its own beats.
    expect(statusAt(timeline, beats, 0.25, null)).toBe('coding');
  });

  it("tells a beat about the visitor's pick, or falls back to its plain line", () => {
    expect(statusAt(timeline, beats, 0, 'leads')).toBe('sketching your leads');
    expect(statusAt(timeline, beats, 0, 'devs')).toBe('sketching');
    expect(statusAt(timeline, beats, 0.25, 'devs')).toBe('writing rules');
  });

  it('holds the last beat through the closing hold, and is empty before a shot has one', () => {
    expect(statusAt(timeline, beats, SERVICES_REEL.timelineEnd, null)).toBe('on the phone');
    expect(statusAt(timeline, beats, 0.85, null)).toBe('');
  });

  it('has a line for every moment of the services film, in every language', () => {
    for (const [locale, localeBeats] of Object.entries(statusBeats)) {
      for (let p = 0; p <= SERVICES_REEL.timelineEnd; p += 0.01) {
        expect(statusAt(timeline, localeBeats, p, null), `${locale} at ${p.toFixed(2)}`).not.toBe('');
      }
      for (const beat of localeBeats) expect(() => timeline.shotByName(beat.shot)).not.toThrow();
    }
  });
});
