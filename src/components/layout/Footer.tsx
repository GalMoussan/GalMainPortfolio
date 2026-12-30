import Link from 'next/link';
import { socialLinks } from '@/data/social-links';
import { IconGitHub, IconInstagram, IconTwitter, IconLinkedIn, IconCodepen } from '@/components/ui/Icons';
import { englishFooterLabels, type FooterLabels } from './footerLabels';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  GitHub: IconGitHub,
  Instagram: IconInstagram,
  Twitter: IconTwitter,
  LinkedIn: IconLinkedIn,
  Codepen: IconCodepen,
};

/** Site footer; a translated page passes its own labels (the legal pages themselves are in English). */
export function Footer({ labels = englishFooterLabels }: { labels?: FooterLabels }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-[1] flex flex-col items-center justify-center py-[15px] px-0 text-center min-h-[70px]">
      <div className="flex items-center gap-[20px] mb-[10px] md:hidden">
        {socialLinks.map((link) => {
          const Icon = iconMap[link.name];
          return (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              aria-label={link.name}
              className="text-[var(--linen-dim)] hover:text-[var(--amber)] transition-colors p-[10px]"
            >
              {Icon && <Icon size={20} />}
            </a>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-[8px]">
        <a
          href="https://github.com/galmoussan"
          target="_blank"
          rel="noreferrer"
          className="text-[12px] tracking-[0.02em] text-[var(--linen-faint)] hover:text-[var(--amber)] transition-colors leading-[1]"
        >
          {labels.builtBy}
        </a>

        <div className="text-[12px] tracking-[0.02em] text-[var(--linen-faint)] leading-[1]">
          © {currentYear} {labels.rights}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-[8px] text-[12px] tracking-[0.02em] text-[var(--linen-faint)]">
          <Link href="/privacy-policy" className="hover:text-[var(--amber)] transition-colors">
            {labels.privacy}
          </Link>
          <span>·</span>
          <Link href="/terms" className="hover:text-[var(--amber)] transition-colors">
            {labels.terms}
          </Link>
          <span>·</span>
          <Link href="/cookie-policy" className="hover:text-[var(--amber)] transition-colors">
            {labels.cookies}
          </Link>
        </div>
      </div>
    </footer>
  );
}
