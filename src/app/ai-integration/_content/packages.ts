import type { Locale } from '@/lib/site';
import type { VerticalConfig } from '../_lib/verticals/types';
import type { PainId } from './pains';

/** Also the key of the vertical's example of what the package builds. */
export type PackageId = keyof VerticalConfig['serviceExamples'];

export type Package = {
  id: PackageId;
  priceUSD: number;
  priceILS: number;
  /** The price is a starting point. */
  from?: boolean;
  popular?: boolean;
  /** The hero pick this package answers: marked "Your fix" once the visitor picks it. */
  fixes?: PainId;
};

export type PackageCopy = { name: string; whoFor: string; features: string[] };

/** The three fixed-price packages: shown on the page and listed as offers in its structured data. */
export const packages: Package[] = [
  { id: 'starter', priceUSD: 1000, priceILS: 3500, fixes: 'leads' },
  { id: 'business', priceUSD: 3000, priceILS: 10500, popular: true, fixes: 'busywork' },
  { id: 'full', priceUSD: 6000, priceILS: 21000, from: true },
];

export const packageCopy: Record<Locale, Record<PackageId, PackageCopy>> = {
  en: {
    starter: {
      name: 'Starter Agent',
      whoFor: 'See what one agent can do.',
      features: ['One agent, one workflow', 'Connects up to 2 of your tools', 'Live in 7 days', '30 days of free tweaks'],
    },
    business: {
      name: 'Business System',
      whoFor: 'Three workflows that run themselves.',
      features: [
        '3–5 agents working together',
        'Connects up to 5 tools',
        'Monitoring dashboard',
        'Live in 2–3 weeks',
        '60 days of free tweaks + a strategy session',
      ],
    },
    full: {
      name: 'Full Autonomous Operation',
      whoFor: 'Your operations, running while you sleep.',
      features: [
        'Custom multi-agent infrastructure',
        'Any number of integrations',
        'A knowledge base of your business',
        'Admin dashboard and audit logs',
        'Live in 3–4 weeks',
        '90 days of free tweaks + monthly strategy calls for 3 months',
      ],
    },
  },
  he: {
    starter: {
      name: 'סוכן ראשון',
      whoFor: 'לראות מה סוכן אחד יודע לעשות.',
      features: ['סוכן אחד, תהליך אחד', 'מתחבר לעד 2 מהכלים שלכם', 'באוויר תוך 7 ימים', '30 ימים של שינויים בחינם'],
    },
    business: {
      name: 'מערכת עסקית',
      whoFor: 'שלושה תהליכים שרצים לבד.',
      features: [
        '3–5 סוכנים שעובדים יחד',
        'מתחבר לעד 5 כלים',
        'דשבורד ניטור',
        'באוויר תוך 2–3 שבועות',
        '60 ימים של שינויים בחינם + פגישת אסטרטגיה',
      ],
    },
    full: {
      name: 'תפעול אוטונומי מלא',
      whoFor: 'התפעול שלכם, רץ בזמן שאתם ישנים.',
      features: [
        'תשתית מרובת סוכנים בהתאמה אישית',
        'אינטגרציות ללא הגבלה',
        'מאגר ידע על העסק שלכם',
        'דשבורד ניהול ויומני ביקורת',
        'באוויר תוך 3–4 שבועות',
        '90 ימים של שינויים בחינם + שיחת אסטרטגיה חודשית במשך 3 חודשים',
      ],
    },
  },
};
