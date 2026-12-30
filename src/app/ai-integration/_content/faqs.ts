import type { Locale } from '@/lib/site';
import type { FAQEntry } from '../_lib/verticals/types';

/** FAQs every vertical shows; a vertical's own come after them. */
export const baseFaqs: Record<Locale, FAQEntry[]> = {
  en: [
    {
      question: 'How do I know if my workflow is a good AI agent candidate?',
      answer:
        'Good candidates are repetitive (weekly or daily), follow rules you could explain, pull data from several tools, and keep getting delayed because they are tedious. If you catch yourself saying "someone should really automate this", it probably is one.',
    },
    {
      question: 'Is my business the right size?',
      answer:
        "It depends on the workflow, not the headcount. If repetitive operations eat 10+ hours a week and slow your growth, we should talk. If you're still finding product-market fit, a spreadsheet may serve you better. For larger companies I'm a better fit for one department or one painful workflow than a company-wide rollout: we prove it there first.",
    },
    {
      question: 'What happens if the AI makes a mistake?',
      answer:
        'We design for it. Critical actions wait for your approval: the agent drafts the proposal, you send it. Everything else is logged with the reasoning behind each decision, so mistakes are easy to spot and fix, and you tune the approval thresholds over time.',
    },
    {
      question: 'Do the agents replace my employees?',
      answer:
        'No. They take over the tedious parts of the job. The agent reads and sorts 50 emails; your team closes the deal with the qualified lead.',
    },
    {
      question: 'What do you need from me to start?',
      answer:
        'Access to the tools we connect, 2–3 hours in the first week to walk me through the workflow and its edge cases, and a 20-minute check-in every 48 hours during the build.',
    },
    {
      question: 'Do I own the code?',
      answer:
        'Yes: the code, the documentation and the deployment instructions. Change it, hand it to another developer or shut it down. No lock-in.',
    },
    {
      question: 'What does it cost after launch?',
      answer:
        'Nothing to me. You pay your cloud provider for hosting ($30–200/month) and the AI provider for usage (usually $50–500/month, depending on volume), directly and without markup. I estimate both on the free call. If usage grows, I can help you cut it with cheaper models or more human checkpoints.',
    },
    {
      question: 'Do you offer refunds?',
      answer:
        "Yes. If after the free call and the architecture you decide it isn't right for you, you get 100% back. If the finished system fails to do what we scoped, you get your money back. Changing your mind mid-build we talk through case by case.",
    },
  ],
  he: [
    {
      question: 'איך אדע אם התהליך שלי מתאים לסוכן AI?',
      answer:
        'תהליכים מתאימים חוזרים על עצמם (כל יום או כל שבוע), פועלים לפי חוקים שאפשר להסביר, מושכים נתונים מכמה כלים, ונדחים כל הזמן כי הם מייגעים. אם תפסתם את עצמכם אומרים "מישהו באמת צריך לעשות לזה אוטומציה", כנראה שזה אחד כזה.',
    },
    {
      question: 'העסק שלי בגודל המתאים?',
      answer:
        'זה תלוי בתהליך, לא במספר העובדים. אם פעולות שחוזרות על עצמן אוכלות יותר מ־10 שעות בשבוע ומאטות את הצמיחה, כדאי שנדבר. אם אתם עדיין מחפשים התאמה בין המוצר לשוק, ייתכן שגיליון אקסל ישרת אתכם טוב יותר. בחברות גדולות אני מתאים יותר למחלקה אחת או לתהליך כואב אחד מאשר להטמעה בכל החברה: קודם מוכיחים שזה עובד שם.',
    },
    {
      question: 'מה קורה אם ה־AI טועה?',
      answer:
        'מתכננים את זה מראש. פעולות קריטיות מחכות לאישור שלכם: הסוכן מנסח את ההצעה, אתם שולחים. כל השאר מתועד יחד עם הנימוק מאחורי כל החלטה, כך שקל לזהות טעויות ולתקן אותן, ועם הזמן אתם מכווננים את ספי האישור.',
    },
    {
      question: 'הסוכנים יחליפו את העובדים שלי?',
      answer:
        'לא. הם לוקחים את החלקים המייגעים בעבודה. הסוכן קורא וממיין 50 מיילים, והצוות שלכם סוגר את העסקה עם הליד המתאים.',
    },
    {
      question: 'מה אתה צריך ממני כדי להתחיל?',
      answer:
        'גישה לכלים שנחבר, 2–3 שעות בשבוע הראשון כדי להראות לי את התהליך ואת מקרי הקצה שלו, ועדכון של 20 דקות כל 48 שעות בזמן הבנייה.',
    },
    {
      question: 'הקוד שייך לי?',
      answer: 'כן: הקוד, התיעוד והוראות ההתקנה. אפשר לשנות אותו, להעביר אותו למפתח אחר או לכבות אותו. בלי נעילה.',
    },
    {
      question: 'כמה זה עולה אחרי ההשקה?',
      answer:
        'לי, כלום. אתם משלמים ישירות לספק הענן על האחסון (₪100–700 בחודש) ולספק ה־AI על השימוש (בדרך כלל ₪175–1,750 בחודש, לפי הנפח), בלי תוספת. אני מעריך את שניהם בשיחה החינמית. אם השימוש גדל, אפשר להוזיל אותו עם מודלים זולים יותר או עם יותר נקודות אישור אנושיות.',
    },
    {
      question: 'יש החזר כספי?',
      answer:
        'כן. אם אחרי השיחה החינמית והארכיטקטורה תחליטו שזה לא בשבילכם, תקבלו 100% בחזרה. אם המערכת הגמורה לא עושה את מה שסיכמנו, תקבלו את הכסף בחזרה. אם תשנו את דעתכם באמצע הבנייה, נדבר על זה לגופו של עניין.',
    },
  ],
};
