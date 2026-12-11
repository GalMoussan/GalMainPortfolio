import type { PainId } from './pains';

export type StatusBeat = {
  /** Shot of the services film. */
  shot: string;
  /** From how far through the shot (0–1) the line applies, until the next beat. */
  from: number;
  text: string;
  /** The same moment, told about the visitor's pick. */
  byPain?: Partial<Record<PainId, string>>;
};

/**
 * What Gal is doing behind the cards, frame by frame: the live status line on every card follows
 * the footage through the working day.
 */
export const statusBeats: StatusBeat[] = [
  {
    shot: 'plan',
    from: 0,
    text: 'sketching your workflow on the glass',
    byPain: {
      leads: 'sketching where your leads go missing',
      busywork: 'mapping every copy-paste in your week',
      devs: "sketching your team's agent workflow",
    },
  },
  {
    shot: 'plan',
    from: 0.45,
    text: 'turning boxes and arrows into agents',
    byPain: {
      leads: 'drawing the agent that catches every lead',
      busywork: 'crossing out the steps nobody should do by hand',
      devs: 'splitting the work: spec, build, review',
    },
  },
  {
    shot: 'plan',
    from: 0.8,
    text: 'deciding who does what: agents or people',
    byPain: { devs: 'deciding which agent gets which job' },
  },
  {
    shot: 'code',
    from: 0,
    text: 'picking the right crew for the job',
  },
  {
    shot: 'code',
    from: 0.35,
    text: 'sitting down to write the first agent',
    byPain: {
      leads: 'writing the lead-scoring agent',
      busywork: 'writing the agent that syncs your tools',
      devs: "writing your repo's rules file",
    },
  },
  {
    shot: 'code',
    from: 0.7,
    text: 'heads-down. do not disturb.',
  },
  {
    shot: 'spark',
    from: 0,
    text: 'connecting it to your tools',
    byPain: {
      leads: 'hooking it up to your inbox and CRM',
      busywork: 'hooking up your spreadsheets and CRM',
      devs: 'wiring in the review agent',
    },
  },
  {
    shot: 'spark',
    from: 0.4,
    text: 'first test run…',
  },
  {
    shot: 'spark',
    from: 0.6,
    text: 'it works. trying not to celebrate yet',
    byPain: {
      leads: 'first lead scored and answered in 12 seconds',
      busywork: 'first sync done. nobody copy-pasted anything',
      devs: 'first PR written, reviewed and green',
    },
  },
  {
    shot: 'system',
    from: 0,
    text: 'the system is assembling itself',
  },
  {
    shot: 'system',
    from: 0.4,
    text: 'adding monitoring, alerts and audit logs',
  },
  {
    shot: 'system',
    from: 0.65,
    text: 'leaning back. it runs on its own',
  },
  {
    shot: 'shipped',
    from: 0,
    text: 'final checks before launch',
  },
  {
    shot: 'shipped',
    from: 0.3,
    text: 'shipped. lights out, still running',
    byPain: {
      leads: 'shipped. your leads get answered tonight',
      busywork: 'shipped. the copy-pasting is over',
      devs: 'shipped. your team takes it from here',
    },
  },
  {
    shot: 'shipped',
    from: 0.6,
    text: 'checking his phone for your message',
  },
];
