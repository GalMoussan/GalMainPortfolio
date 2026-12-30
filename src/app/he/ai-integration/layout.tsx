import { Frank_Ruhl_Libre, Heebo } from 'next/font/google';
import { ServicesShell } from '@/app/ai-integration/_components/ServicesShell';

/** Hebrew faces beside the site's own: Latin text keeps Fraunces and Geist, Hebrew falls through to these. */
const heebo = Heebo({ subsets: ['hebrew'], variable: '--font-heebo', display: 'swap' });
const frankRuhl = Frank_Ruhl_Libre({ subsets: ['hebrew'], variable: '--font-frank-ruhl', display: 'swap' });

/**
 * The Hebrew services page. The site's root document is English, so the page declares its own
 * language and direction; see the `.he-root` rules in globals.css for what flips and what doesn't.
 */
export default function HebrewServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="he" dir="rtl" className={`he-root ${heebo.variable} ${frankRuhl.variable}`}>
      <ServicesShell locale="he">{children}</ServicesShell>
    </div>
  );
}
