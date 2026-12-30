import type { Locale } from '@/lib/site';

export type TrainingOffer = {
  name: string;
  whoFor: string;
  points: string[];
};

export const trainingOffers: Record<Locale, TrainingOffer[]> = {
  en: [
    {
      name: 'Team workshop',
      whoFor: 'For dev teams. Half or full day.',
      points: [
        'Setting up the agent properly: project memory, rules files, permissions',
        'Planning before building: specs, task breakdown, small reviewable steps',
        'Sub-agents, review loops and quality gates',
        'Connecting tools and data (MCP)',
        'Hands-on, in your own codebase',
      ],
    },
    {
      name: '1:1 coaching',
      whoFor: 'For developers and founders who code.',
      points: [
        'Sessions on your real project, not toy examples',
        'Your workflow reviewed and tightened',
        "A setup you keep using after we're done",
      ],
    },
    {
      name: 'Team onboarding',
      whoFor: 'For teams adopting coding agents.',
      points: [
        'I set up the agent workflow inside your repos: rules, commands, review agents',
        'Train the team on it',
        'Follow-up sessions as you scale it',
      ],
    },
  ],
  he: [
    {
      name: 'סדנה לצוות',
      whoFor: 'לצוותי פיתוח. חצי יום או יום מלא.',
      points: [
        'הגדרה נכונה של הסוכן: זיכרון פרויקט, קובצי חוקים והרשאות',
        'תכנון לפני בנייה: מפרטים, פירוק משימות וצעדים קטנים שקל לבדוק',
        'תת־סוכנים, לולאות בדיקה ושערי איכות',
        'חיבור כלים ונתונים (MCP)',
        'עבודה מעשית, בקוד שלכם',
      ],
    },
    {
      name: 'ליווי אישי 1:1',
      whoFor: 'למפתחים ולמייסדים שכותבים קוד.',
      points: [
        'מפגשים על הפרויקט האמיתי שלכם, לא על דוגמאות צעצוע',
        'סקירה והידוק של שיטת העבודה שלכם',
        'סביבת עבודה שתמשיכו להשתמש בה גם אחרי שנסיים',
      ],
    },
    {
      name: 'הטמעה בצוות',
      whoFor: 'לצוותים שמאמצים סוכני קוד.',
      points: [
        'אני מקים את שיטת העבודה עם הסוכנים בתוך הריפוזיטוריז שלכם: חוקים, פקודות וסוכני בדיקה',
        'מדריך את הצוות לעבוד איתה',
        'מפגשי המשך כשאתם מרחיבים אותה',
      ],
    },
  ],
};
