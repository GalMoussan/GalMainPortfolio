import { englishFooterLabels, type FooterLabels } from '@/components/layout/footerLabels';
import type { NavLink } from '@/components/layout/Nav';
import { SERVICES_REEL, type Reel } from '@/lib/sequenceConfig';
import { SERVICES_PATH, type Locale } from '@/lib/site';
import { modernAiStack } from './about';

type Heading = { subtitle: string; title: string };

/** Every line of the services page's own copy that isn't vertical content or a content list. */
export type UiCopy = {
  skipToContent: string;
  nav: readonly NavLink[];
  navCta: string;
  /** The header chip that opens the page in the other language. */
  languageSwitch: { label: string; href: string; hrefLang: Locale };
  hero: { cta: string; seePricing: string };
  picker: { question: string; ack: string };
  difference: Heading & {
    intro: string;
    typical: string;
    real: string;
    comparisons: { criterion: string; typical: string; real: string }[];
  };
  demo: { illustrative: string; beforeTag: string; afterTag: string; hint: string; sliderLabel: string };
  packages: Heading & {
    lead: string;
    popular: string;
    from: string;
    example: string;
    vat: string;
    runningCosts: string;
    hosting: string;
    aiUsage: string;
    note: string;
    worksWith: string;
    cta: string;
  };
  pickBadge: string;
  work: Heading & { problem: string; built: string };
  /** The film's chapter label and chapter titles, one per shot of the services reel. */
  film: Pick<Reel, 'chapterLabel' | 'chapterTitles'>;
  reveals: { spark: string; system: string; night: string };
  process: Heading & { steps: { title: string; when: string; text: string }[] };
  training: Heading & { intro: string; footnote: string; cta: string };
  development: Heading & { text: string; cta: string };
  about: Heading & { points: { title: string; text: string }[]; imageAlt: string; footerLine: string };
  faq: Heading;
  finalCta: { eyebrow: string; line: string; title: string; text: string; cta: string; email: string };
  liveLabel: string;
  /** Prefilled WhatsApp messages, by the call-to-action's intent. */
  whatsapp: { bookCall: string; training: string; development: string };
  footer: FooterLabels;
};

export const ui: Record<Locale, UiCopy> = {
  en: {
    skipToContent: 'Skip to Content',
    nav: [
      { name: 'Pricing', url: '#packages' },
      { name: 'Work', url: '#work' },
      { name: 'Process', url: '#how-it-works' },
      { name: 'FAQ', url: '#faq' },
      { name: 'Contact', url: '#contact' },
    ],
    navCta: 'Book free call',
    languageSwitch: { label: 'עברית', href: SERVICES_PATH.he, hrefLang: 'he' },
    hero: { cta: 'Book a free 30-min call', seePricing: 'See pricing ↓' },
    picker: { question: "What's your mess?", ack: 'Got it. Scroll on.' },
    difference: {
      subtitle: 'The difference',
      title: 'Zapier could never',
      intro:
        'An automation follows the rules you wrote. An agent reads the situation, decides, and tells you why. Drag the handle to compare before and after.',
      typical: 'Usually sold',
      real: 'What I build',
      comparisons: [
        { criterion: 'Tool', typical: 'Zapier / Make template', real: 'Custom autonomous agent' },
        { criterion: 'Decisions', typical: 'Rigid if/then rules', real: 'Reasons about context' },
        { criterion: 'Edge cases', typical: 'Breaks, needs a manual fix', real: 'Adapts and self-corrects' },
        {
          criterion: 'Example',
          typical: '"Form submitted → Slack message"',
          real: '"Read the lead, score it, draft a reply in your voice, schedule the follow-up, log why"',
        },
      ],
    },
    demo: {
      illustrative: 'Illustrative example',
      beforeTag: 'Manual · Slow · Errors',
      afterTag: 'Autonomous · 24/7 · Logged',
      hint: '← Drag to compare →',
      sliderLabel: 'Adjust comparison slider',
    },
    packages: {
      subtitle: 'Packages & pricing',
      title: 'Three ways to hire a robot army',
      lead: 'Three fixed prices. You own the code, and pay the running costs straight to your providers.',
      popular: 'Most popular',
      from: 'from ',
      example: 'Example: ',
      vat: '+ VAT',
      runningCosts: 'Running costs, every month',
      hosting: 'Hosting: $30–200 (₪100–700), paid to your cloud provider',
      aiUsage: 'AI usage: usually $50–500 (₪175–1,750), paid to the AI provider, depending on volume',
      note: 'Paid directly, never through me, and estimated on the free call. Shekel prices are before VAT.',
      worksWith: 'Works with',
      cta: 'Which one fits? Ask me →',
    },
    pickBadge: 'Your fix',
    work: { subtitle: "Systems I've built", title: 'Things that work while I sleep', problem: 'Problem: ', built: 'Built: ' },
    film: { chapterLabel: SERVICES_REEL.chapterLabel, chapterTitles: SERVICES_REEL.chapterTitles },
    reveals: { spark: 'It clicks.', system: 'Now watch it build itself.', night: 'Lights out. Still running.' },
    process: {
      subtitle: 'How it works',
      title: 'Call → coffee → code → live',
      steps: [
        {
          title: 'Diagnostic',
          when: 'Free, 30 min',
          text: "We map your workflows and find the best place to start. If AI isn't the answer, I'll tell you. Some businesses I turn away.",
        },
        {
          title: 'Architecture',
          when: 'Included',
          text: 'You see the whole system before any code: which tools it touches, where AI decides, where a person approves.',
        },
        {
          title: 'Build',
          when: '1–4 weeks',
          text: 'Every 48 hours you get a working link to test. No month-long black box.',
        },
        {
          title: 'Launch & tune',
          when: '30–90 days included',
          text: 'We go live, watch it on real data and adjust. Monitoring and alerts tell you the moment something breaks.',
        },
      ],
    },
    training: {
      subtitle: 'Training',
      title: 'Learn to drive the robots',
      intro:
        'Most people use Claude Code like a smarter autocomplete. I teach the workflow that ships: a spec before code, agents with clear roles, a reviewer on every change and a quality gate before merge. On Claude Code, Codex, Cursor or whatever your team already pays for. No AI experience needed.',
      footnote:
        "Prices on request. Not a developer? Business owners get a shorter session on what coding agents can and can't do for you.",
      cta: 'Ask about training →',
    },
    development: {
      subtitle: 'Development',
      title: 'Not an agent problem? Still my problem.',
      text: 'Websites, web apps, internal tools, integrations, games, any size. A fixed quote after a free call, a build you can test every 48 hours, and code you own. Full Hebrew / RTL support when you need it.',
      cta: 'Get a quote →',
    },
    about: {
      subtitle: "Yes, it's just me",
      title: 'One person. No agency.',
      points: [
        {
          title: 'Builder, not consultant.',
          text: "Fullstack developer for 5+ years, former tech lead on production systems, today Chief of AI & Development at a school. I don't subcontract: the person selling you the system builds it.",
        },
        { title: modernAiStack.title, text: modernAiStack.body },
        {
          title: 'I teach this.',
          text: "I've taught AI to kids and youth. If I can explain agents to a 13-year-old, I can get your developers shipping with them.",
        },
        {
          title: 'Honest about fit.',
          text: "Some processes need a better spreadsheet, not an agent. I'd rather tell you on the free call than build something that doesn't work.",
        },
      ],
      imageAlt: 'Gal Moussan',
      footerLine: 'Israel · Remote · Hebrew & English',
    },
    faq: { subtitle: 'FAQ', title: 'Questions people ask at 23:00' },
    finalCta: {
      eyebrow: "Let's talk",
      line: "He's checking his phone.",
      title: 'Make it buzz.',
      text: "A free 30-minute call. Tell me what's eating your week, and I'll tell you honestly what an agent can and can't do about it. I usually reply within a few hours.",
      cta: 'Make it buzz →',
      email: 'Or email me',
    },
    liveLabel: 'Live',
    whatsapp: {
      bookCall: "Hi Gal, I'd like to book a free 30-min call about my business.",
      training: "Hi Gal, I'd like to hear about coding-agent training for my team.",
      development: "Hi Gal, I have a development project I'd like a quote for.",
    },
    footer: englishFooterLabels,
  },

  he: {
    skipToContent: 'דלגו לתוכן',
    nav: [
      { name: 'מחירים', url: '#packages' },
      { name: 'עבודות', url: '#work' },
      { name: 'תהליך', url: '#how-it-works' },
      { name: 'שאלות', url: '#faq' },
      { name: 'צרו קשר', url: '#contact' },
    ],
    navCta: 'שיחה חינם',
    languageSwitch: { label: 'English', href: SERVICES_PATH.en, hrefLang: 'en' },
    hero: { cta: 'לשיחה חינם של 30 דקות', seePricing: 'למחירים ↓' },
    picker: { question: 'מה הבלגן אצלכם?', ack: 'קיבלתי. גללו הלאה.' },
    difference: {
      subtitle: 'ההבדל',
      title: 'את זה Zapier לא יעשה',
      intro:
        'אוטומציה עושה בדיוק מה שכתבתם לה. סוכן קורא את המצב, מחליט, ומסביר לכם למה. גררו את הידית כדי להשוות בין לפני לאחרי.',
      typical: 'מה שבדרך כלל מוכרים',
      real: 'מה שאני בונה',
      comparisons: [
        { criterion: 'כלי', typical: 'תבנית של Zapier או Make', real: 'סוכן אוטונומי שנבנה בשבילכם' },
        { criterion: 'החלטות', typical: 'חוקים נוקשים של "אם… אז…"', real: 'מבין את ההקשר ומחליט' },
        { criterion: 'מקרי קצה', typical: 'נשבר ומחכה לתיקון ידני', real: 'מסתגל ומתקן את עצמו' },
        {
          criterion: 'דוגמה',
          typical: '"נשלח טופס ← הודעה בסלאק"',
          real: '"קורא את הליד, נותן לו ציון, מנסח תשובה בסגנון שלכם, קובע פולואפ ומתעד למה"',
        },
      ],
    },
    demo: {
      illustrative: 'דוגמה להמחשה',
      beforeTag: 'ידני · איטי · שגיאות',
      afterTag: 'אוטונומי · 24/7 · מתועד',
      hint: '← גררו להשוואה →',
      sliderLabel: 'מחוון השוואה בין לפני לאחרי',
    },
    packages: {
      subtitle: 'חבילות ומחירים',
      title: 'שלוש דרכים לגייס צבא רובוטים',
      lead: 'שלושה מחירים קבועים. הקוד שייך לכם, ואת עלויות ההפעלה אתם משלמים ישירות לספקים.',
      popular: 'הכי פופולרי',
      from: 'החל מ־',
      example: 'לדוגמה: ',
      vat: '+ מע״מ',
      runningCosts: 'עלויות הפעלה, כל חודש',
      hosting: 'אחסון: ₪100–700, לספק הענן',
      aiUsage: 'שימוש ב־AI: בדרך כלל ₪175–1,750, לספק ה־AI, לפי הנפח',
      note: 'משולם ישירות לספקים, אף פעם לא דרכי, ואני מעריך את שניהם בשיחה החינמית. כל המחירים לפני מע״מ.',
      worksWith: 'עובד עם',
      cta: 'לא בטוחים מה מתאים? שאלו אותי ←',
    },
    pickBadge: 'הפתרון שלכם',
    work: { subtitle: 'מערכות שבניתי', title: 'דברים שעובדים בזמן שאני ישן', problem: 'הבעיה: ', built: 'מה בניתי: ' },
    film: {
      chapterLabel: 'פרק',
      chapterTitles: {
        plan: 'הלוח',
        code: 'בוחרים צוות',
        spark: 'משהו מתחבר',
        system: 'זה בונה את עצמו',
        shipped: 'באוויר',
      },
    },
    reveals: { spark: 'נפל האסימון.', system: 'עכשיו תראו איך זה בונה את עצמו.', night: 'האורות כבויים. זה עדיין רץ.' },
    process: {
      subtitle: 'איך זה עובד',
      title: 'שיחה ← קפה ← קוד ← באוויר',
      steps: [
        {
          title: 'אבחון',
          when: 'חינם, 30 דקות',
          text: 'ממפים את תהליכי העבודה שלכם ומוצאים את המקום הכי טוב להתחיל בו. אם AI הוא לא הפתרון, אני אגיד לכם. יש עסקים שאני אומר להם לא.',
        },
        {
          title: 'ארכיטקטורה',
          when: 'כלול',
          text: 'רואים את כל המערכת לפני שורת קוד אחת: באילו כלים היא נוגעת, איפה ה־AI מחליט ואיפה אדם מאשר.',
        },
        {
          title: 'בנייה',
          when: '1–4 שבועות',
          text: 'כל 48 שעות מקבלים קישור עובד לבדיקה. בלי קופסה שחורה של חודש.',
        },
        {
          title: 'השקה וכיוונון',
          when: '30–90 ימים כלולים',
          text: 'עולים לאוויר, עוקבים אחרי המערכת על נתונים אמיתיים ומכווננים. ניטור והתראות מודיעים לכם ברגע שמשהו נשבר.',
        },
      ],
    },
    training: {
      subtitle: 'הדרכות',
      title: 'ללמוד לנהוג ברובוטים',
      intro:
        'רוב האנשים משתמשים ב־Claude Code כמו בהשלמה אוטומטית חכמה. אני מלמד את שיטת העבודה שמביאה תוצאות: מפרט לפני קוד, סוכנים עם תפקידים ברורים, בודק על כל שינוי ושער איכות לפני מיזוג. ב־Claude Code, ב־Codex, ב־Cursor או בכל כלי שהצוות כבר משלם עליו. לא צריך ניסיון קודם ב־AI.',
      footnote:
        'המחיר לפי בקשה. לא מפתחים? לבעלי עסקים יש מפגש קצר יותר על מה סוכני קוד יכולים, ומה לא, לעשות בשבילכם.',
      cta: 'לפרטים על ההדרכות ←',
    },
    development: {
      subtitle: 'פיתוח',
      title: 'לא בעיה של סוכנים? עדיין הבעיה שלי.',
      text: 'אתרים, אפליקציות ווב, כלים פנימיים, אינטגרציות ומשחקים, בכל גודל. הצעת מחיר קבועה אחרי שיחה חינם, גרסה לבדיקה כל 48 שעות, וקוד שנשאר שלכם. עברית ו־RTL מלאים, כמובן.',
      cta: 'לקבלת הצעת מחיר ←',
    },
    about: {
      subtitle: 'כן, זה רק אני',
      title: 'אדם אחד. בלי סוכנות.',
      points: [
        {
          title: 'בונה, לא יועץ.',
          text: 'מפתח פולסטאק כבר יותר מ־5 שנים, לשעבר ראש צוות טכני על מערכות פרודקשן, והיום ראש תחום AI ופיתוח בבית ספר. אני לא מעביר לקבלני משנה: מי שמוכר לכם את המערכת הוא מי שבונה אותה.',
        },
        {
          title: 'סטאק AI עדכני, כל יום.',
          text: 'אני מריץ כל יום פייפליינים אוטונומיים של סוכני Claude Code, ועובד עם המודלים החדשים כבר בשבוע שהם יוצאים. אני בונה מערכות מרובות סוכנים בפרודקשן כבר יותר משנה.',
        },
        {
          title: 'אני מלמד את זה.',
          text: 'לימדתי AI ילדים ובני נוער. אם אני מצליח להסביר סוכנים לילד בן 13, אני יכול לגרום למפתחים שלכם לעבוד איתם.',
        },
        {
          title: 'כנות לגבי התאמה.',
          text: 'יש תהליכים שצריכים גיליון אקסל טוב יותר, לא סוכן. אני מעדיף להגיד לכם את זה בשיחה החינמית מאשר לבנות משהו שלא יעבוד.',
        },
      ],
      imageAlt: 'גל מוסאן',
      footerLine: 'ישראל · מרחוק · עברית ואנגלית',
    },
    faq: { subtitle: 'שאלות נפוצות', title: 'שאלות ששואלים ב־23:00' },
    finalCta: {
      eyebrow: 'בואו נדבר',
      line: 'הוא בודק את הטלפון.',
      title: 'תנו לטלפון לרטוט.',
      text: 'שיחה חינם של 30 דקות. ספרו לי מה אוכל לכם את השבוע, ואני אגיד לכם בכנות מה סוכן יכול לעשות עם זה, ומה לא. בדרך כלל אני עונה תוך כמה שעות.',
      cta: 'שלחו הודעה ←',
      email: 'או שלחו מייל',
    },
    liveLabel: 'עכשיו',
    whatsapp: {
      bookCall: 'היי גל, אשמח לקבוע שיחת היכרות חינם של 30 דקות על העסק שלי.',
      training: 'היי גל, אשמח לשמוע על הדרכות סוכני קוד לצוות שלי.',
      development: 'היי גל, יש לי פרויקט פיתוח ואשמח להצעת מחיר.',
    },
    footer: {
      builtBy: 'נבנה על ידי גל מוסאן',
      rights: 'גל מוסאן. כל הזכויות שמורות.',
      privacy: 'מדיניות פרטיות',
      terms: 'תנאי שימוש',
      cookies: 'מדיניות עוגיות',
    },
  },
};
