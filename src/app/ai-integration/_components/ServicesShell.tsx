import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Nav } from '@/components/layout/Nav';
import { SocialSidebar } from '@/components/layout/SocialSidebar';
import { EmailSidebar } from '@/components/layout/EmailSidebar';
import { ConditionalAnalytics } from '@/components/ConditionalAnalytics';
import { ConditionalScrollTracker } from '@/components/ConditionalScrollTracker';
import type { Locale } from '@/lib/site';
import { ui } from '../_content/ui';
import { LocaleProvider } from '../_lib/locale';
import { PickProvider } from '../_lib/pick';
import { CtaButton } from './CtaButton';

/**
 * The services page's chrome in either language: the home page's chrome around the same film, a
 * different reel. The visitor's pick reaches the nav's call button too, and the header links to the
 * page in the other language.
 */
export function ServicesShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = ui[locale];
  const other = t.languageSwitch;
  return (
    <LocaleProvider locale={locale}>
      <PickProvider>
        <a
          href="#content"
          className="absolute -top-10 start-0 z-[100] rounded-full bg-[var(--green)] px-5 py-3 font-sans text-[14px] font-medium text-[var(--navy)] transition-all duration-200 focus:top-0"
        >
          {t.skipToContent}
        </a>
        <Nav
          film
          links={t.nav}
          action={
            <div className="flex items-center gap-2">
              <Link href={other.href} hrefLang={other.hrefLang} lang={other.hrefLang} className="btn-chip">
                {other.label}
              </Link>
              <CtaButton source="nav" className="btn-chip">
                {t.navCta}
              </CtaButton>
            </div>
          }
        />
        <SocialSidebar />
        <EmailSidebar />
        <div id="content" className="relative z-10">
          {children}
          <div className="bg-[#242633]">
            <Footer labels={t.footer} />
          </div>
        </div>
        <ConditionalScrollTracker />
        {/* Only load Analytics if user has given consent */}
        <ConditionalAnalytics />
      </PickProvider>
    </LocaleProvider>
  );
}
