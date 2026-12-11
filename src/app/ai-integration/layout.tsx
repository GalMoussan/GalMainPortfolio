import { Footer } from '@/components/layout/Footer';
import { Nav, type NavLink } from '@/components/layout/Nav';
import { SocialSidebar } from '@/components/layout/SocialSidebar';
import { EmailSidebar } from '@/components/layout/EmailSidebar';
import { ConditionalAnalytics } from '@/components/ConditionalAnalytics';
import { ConditionalScrollTracker } from '@/components/ConditionalScrollTracker';
import { CtaButton } from './_components/CtaButton';
import { PickProvider } from './_lib/pick';

const links: readonly NavLink[] = [
  { name: 'Pricing', url: '#packages' },
  { name: 'Work', url: '#work' },
  { name: 'Process', url: '#how-it-works' },
  { name: 'FAQ', url: '#faq' },
  { name: 'Contact', url: '#contact' },
];

/**
 * The services page shares the home page's chrome: the same film, a different reel. The visitor's
 * pick reaches the nav's call button too.
 */
export default function AIIntegrationLayout({ children }: { children: React.ReactNode }) {
  return (
    <PickProvider>
      <a
        href="#content"
        className="absolute -top-10 left-0 z-[100] rounded-full bg-[var(--green)] px-5 py-3 font-sans text-[14px] font-medium text-[var(--navy)] transition-all duration-200 focus:top-0"
      >
        Skip to Content
      </a>
      <Nav
        film
        links={links}
        action={
          <CtaButton source="nav" className="btn-chip">
            Book free call
          </CtaButton>
        }
      />
      <SocialSidebar />
      <EmailSidebar />
      <div id="content" className="relative z-10">
        {children}
        <div className="bg-[#242633]">
          <Footer />
        </div>
      </div>
      <ConditionalScrollTracker />
      {/* Only load Analytics if user has given consent */}
      <ConditionalAnalytics />
    </PickProvider>
  );
}
