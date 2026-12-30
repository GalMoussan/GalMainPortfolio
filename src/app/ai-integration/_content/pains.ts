import type { Locale } from '@/lib/site';

/**
 * The hero's "What's your mess?" picker. A pick tunes the page: the demo opens on its scenario,
 * its package or offer is marked, the live status lines talk about it, and the WhatsApp message
 * carries its note.
 */
export const pains = [
  { id: 'leads', scenario: 'lead-handling' },
  { id: 'busywork', scenario: 'data-entry' },
  { id: 'devs', scenario: null },
] as const;

export type PainId = (typeof pains)[number]['id'];

/** Each pick's chip label, and the note it adds to the WhatsApp message. */
export const painCopy: Record<Locale, Record<PainId, { label: string; note: string }>> = {
  en: {
    leads: { label: 'Leads slip through', note: 'Mostly: leads slip through the cracks.' },
    busywork: { label: 'My team copy-pastes all day', note: 'Mostly: my team copy-pastes between tools all day.' },
    devs: { label: 'I want my devs shipping with AI', note: 'Mostly: I want my developers shipping with coding agents.' },
  },
  he: {
    leads: { label: 'לידים הולכים לאיבוד', note: 'בעיקר: לידים נופלים בין הכיסאות.' },
    busywork: { label: 'הצוות שלי מעתיק ומדביק כל היום', note: 'בעיקר: הצוות שלי מעתיק ומדביק בין כלים כל היום.' },
    devs: { label: 'אני רוצה שהמפתחים שלי יעבדו עם AI', note: 'בעיקר: אני רוצה שהמפתחים שלי יעבדו עם סוכני קוד.' },
  },
};
