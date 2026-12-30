import type { Locale } from '@/lib/site';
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
 * the footage through the working day. Both languages keep the same beats.
 */
export const statusBeats: Record<Locale, StatusBeat[]> = {
  en: [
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
    { shot: 'plan', from: 0.8, text: 'deciding who does what: agents or people', byPain: { devs: 'deciding which agent gets which job' } },
    { shot: 'code', from: 0, text: 'picking the right crew for the job' },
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
    { shot: 'code', from: 0.7, text: 'heads-down. do not disturb.' },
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
    { shot: 'spark', from: 0.4, text: 'first test run…' },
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
    { shot: 'system', from: 0, text: 'the system is assembling itself' },
    { shot: 'system', from: 0.4, text: 'adding monitoring, alerts and audit logs' },
    { shot: 'system', from: 0.65, text: 'leaning back. it runs on its own' },
    { shot: 'shipped', from: 0, text: 'final checks before launch' },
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
    { shot: 'shipped', from: 0.6, text: 'checking his phone for your message' },
  ],
  he: [
    {
      shot: 'plan',
      from: 0,
      text: 'משרטט את תהליך העבודה שלכם על הזכוכית',
      byPain: {
        leads: 'משרטט איפה הלידים שלכם הולכים לאיבוד',
        busywork: 'ממפה כל העתק־הדבק בשבוע שלכם',
        devs: 'משרטט את העבודה של הצוות שלכם עם סוכנים',
      },
    },
    {
      shot: 'plan',
      from: 0.45,
      text: 'הופך קופסאות וחצים לסוכנים',
      byPain: {
        leads: 'מצייר את הסוכן שתופס כל ליד',
        busywork: 'מוחק את הצעדים שאף אחד לא צריך לעשות ידנית',
        devs: 'מחלק את העבודה: מפרט, בנייה, בדיקה',
      },
    },
    { shot: 'plan', from: 0.8, text: 'מחליט מי עושה מה: סוכנים או אנשים', byPain: { devs: 'מחליט איזה סוכן מקבל איזו משימה' } },
    { shot: 'code', from: 0, text: 'בוחר את הצוות הנכון למשימה' },
    {
      shot: 'code',
      from: 0.35,
      text: 'מתיישב לכתוב את הסוכן הראשון',
      byPain: {
        leads: 'כותב את הסוכן שמדרג לידים',
        busywork: 'כותב את הסוכן שמסנכרן את הכלים שלכם',
        devs: 'כותב את קובץ החוקים של הריפו שלכם',
      },
    },
    { shot: 'code', from: 0.7, text: 'ראש למטה. לא להפריע.' },
    {
      shot: 'spark',
      from: 0,
      text: 'מחבר את זה לכלים שלכם',
      byPain: {
        leads: 'מחבר את זה לתיבת המייל ול־CRM שלכם',
        busywork: 'מחבר את הגיליונות וה־CRM שלכם',
        devs: 'מחבר את סוכן הבדיקה',
      },
    },
    { shot: 'spark', from: 0.4, text: 'הרצת ניסיון ראשונה…' },
    {
      shot: 'spark',
      from: 0.6,
      text: 'זה עובד. מנסה לא לחגוג עדיין',
      byPain: {
        leads: 'הליד הראשון דורג ונענה תוך 12 שניות',
        busywork: 'הסנכרון הראשון הושלם. אף אחד לא העתיק כלום',
        devs: 'ה־PR הראשון נכתב, נבדק ועבר',
      },
    },
    { shot: 'system', from: 0, text: 'המערכת מרכיבה את עצמה' },
    { shot: 'system', from: 0.4, text: 'מוסיף ניטור, התראות ויומני ביקורת' },
    { shot: 'system', from: 0.65, text: 'נשען אחורה. זה רץ לבד' },
    { shot: 'shipped', from: 0, text: 'בדיקות אחרונות לפני ההשקה' },
    {
      shot: 'shipped',
      from: 0.3,
      text: 'באוויר. האורות כבויים, וזה עדיין רץ',
      byPain: {
        leads: 'באוויר. הלידים שלכם יקבלו תשובה הלילה',
        busywork: 'באוויר. נגמרו ההעתק־הדבק',
        devs: 'באוויר. מכאן הצוות שלכם ממשיך',
      },
    },
    { shot: 'shipped', from: 0.6, text: 'בודק בטלפון אם הגיעה ההודעה שלכם' },
  ],
};
