/**
 * The hero's "What's your mess?" picker. A pick tunes the page: the demo opens on its scenario,
 * its package or offer is marked, the live status lines talk about it, and the WhatsApp message
 * carries its note.
 */
export const pains = [
  {
    id: 'leads',
    label: 'Leads slip through',
    scenario: 'lead-handling',
    note: 'Mostly: leads slip through the cracks.',
  },
  {
    id: 'busywork',
    label: 'My team copy-pastes all day',
    scenario: 'data-entry',
    note: 'Mostly: my team copy-pastes between tools all day.',
  },
  {
    id: 'devs',
    label: 'I want my devs shipping with AI',
    scenario: null,
    note: 'Mostly: I want my developers shipping with coding agents.',
  },
] as const;

export type PainId = (typeof pains)[number]['id'];
