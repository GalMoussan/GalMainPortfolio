import type { VerticalConfig } from '../_lib/verticals/types';
import type { PainId } from './pains';

export type Package = {
  name: string;
  priceUSD: number;
  priceILS: number;
  /** The price is a starting point. */
  from?: boolean;
  popular?: boolean;
  whoFor: string;
  /** Which of the vertical's examples shows what this package builds. */
  example: keyof VerticalConfig['serviceExamples'];
  features: string[];
  /** The hero pick this package answers: marked "Your fix" once the visitor picks it. */
  fixes?: PainId;
};

/** The three fixed-price packages: shown on the page and listed as offers in its structured data. */
export const packages: Package[] = [
  {
    name: 'Starter Agent',
    priceUSD: 1000,
    priceILS: 3500,
    whoFor: 'See what one agent can do.',
    example: 'starter',
    fixes: 'leads',
    features: ['One agent, one workflow', 'Connects up to 2 of your tools', 'Live in 7 days', '30 days of free tweaks'],
  },
  {
    name: 'Business System',
    priceUSD: 3000,
    fixes: 'busywork',
    priceILS: 10500,
    popular: true,
    whoFor: 'Three workflows that run themselves.',
    example: 'business',
    features: [
      '3–5 agents working together',
      'Connects up to 5 tools',
      'Monitoring dashboard',
      'Live in 2–3 weeks',
      '60 days of free tweaks + a strategy session',
    ],
  },
  {
    name: 'Full Autonomous Operation',
    priceUSD: 6000,
    priceILS: 21000,
    from: true,
    whoFor: 'Your operations, running while you sleep.',
    example: 'full',
    features: [
      'Custom multi-agent infrastructure',
      'Any number of integrations',
      'A knowledge base of your business',
      'Admin dashboard and audit logs',
      'Live in 3–4 weeks',
      '90 days of free tweaks + monthly strategy calls for 3 months',
    ],
  },
];
