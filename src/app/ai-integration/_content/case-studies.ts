import { featuredProjects } from '@/data/featured-projects';
import type { Locale } from '@/lib/site';

export type CaseStudy = {
  slug: string;
  title: string;
  tech: string[];
};

export const caseStudies: Record<string, CaseStudy> = {
  authorlex: { slug: 'authorlex', title: 'AuthorLex', tech: ['Next.js', 'Prisma', 'pgvector', 'Custom agent framework'] },
  'digital-creator-ai': {
    slug: 'digital-creator-ai',
    title: 'Digital Creator AI Agent Platform',
    tech: ['BullMQ', 'Claude', 'HeyGen', 'FAL.ai'],
  },
  'transcribe-god': {
    slug: 'transcribe-god',
    title: 'Transcribe God',
    // Same tech as its portfolio card (read from the repo).
    tech: featuredProjects.find((p) => p.title === 'Transcribe God')?.tech ?? [],
  },
};

/** What each system solved and what was built, by case study slug. */
export const caseStudyCopy: Record<Locale, Record<string, { problem: string; solution: string }>> = {
  en: {
    authorlex: {
      problem: 'How to transform unstructured personal reflections into publishable how-to books',
      solution: '4 AI agents coordinate to structure, write, edit, and refine chapters—turning raw thoughts into coherent narratives',
    },
    'digital-creator-ai': {
      problem: 'SMB clients need consistent social media content without hiring a full team',
      solution:
        '5-agent pipeline (TrendScout → ContentStrategist → ScriptWriter → VisualDirector → QualityGate) runs autonomous content generation',
    },
    'transcribe-god': {
      problem: 'Lectures, meetings and videos pile up, and turning them into something you can study takes hours.',
      solution: 'A pipeline that transcribes any recording, summarises it and builds study material from it, end to end.',
    },
  },
  he: {
    authorlex: {
      problem: 'איך הופכים הרהורים אישיים לא מסודרים לספרי הדרכה שאפשר להוציא לאור',
      solution: '4 סוכני AI מתאמים ביניהם מבנה, כתיבה, עריכה וליטוש של פרקים, והופכים מחשבות גולמיות לטקסט קוהרנטי',
    },
    'digital-creator-ai': {
      problem: 'עסקים קטנים ובינוניים צריכים תוכן קבוע לרשתות בלי להעסיק צוות שלם',
      // No parentheses around the Latin run: wrapped inside Hebrew, bidi reorders them across the line break.
      solution: 'פייפליין של 5 סוכנים שמייצר תוכן באופן אוטונומי: TrendScout → ContentStrategist → ScriptWriter → VisualDirector → QualityGate',
    },
    'transcribe-god': {
      problem: 'הרצאות, פגישות וסרטונים נערמים, ולהפוך אותם למשהו שאפשר ללמוד ממנו לוקח שעות.',
      solution: 'פייפליין שמתמלל כל הקלטה, מסכם אותה ובונה ממנה חומרי לימוד, מקצה לקצה.',
    },
  },
};
