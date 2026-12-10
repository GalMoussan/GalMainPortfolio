'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScrollDirection } from '@/hooks/useScrollDirection';

export interface NavLink {
  name: string;
  /** In-page anchor (`#id`, spied on) or a page path. */
  url: string;
}

const homeLinks: readonly NavLink[] = [
  { name: 'About', url: '#about' },
  { name: 'Experience', url: '#jobs' },
  { name: 'Work', url: '#projects' },
  { name: 'Contact', url: '#contact' },
  { name: 'Services', url: '/ai-integration' },
];

const resumeLink = (
  <a
    href="/resume.pdf"
    // Dark backing: an outline alone vanishes over the bright video frames.
    className="btn-chip"
    target="_blank"
    rel="noreferrer"
  >
    Resume
  </a>
);

interface NavProps {
  /** Capsule links; the home page's by default. */
  links?: readonly NavLink[];
  /** Chip at the top right; the résumé by default. */
  action?: React.ReactNode;
  /**
   * The page plays a film: the capsule rests at the bottom of the first screen and docks once
   * scrolled, and spies on its sections. Defaults to the home page only.
   */
  film?: boolean;
}

// Section links are plain in-page anchors: the browser jumps straight to the section and the film
// cuts to its frame. A smooth scroll would fast-forward through hundreds of frames on the way.

export function Nav({ links = homeLinks, action = resumeLink, film }: NavProps) {
  const pathname = usePathname();
  const isFilm = film ?? pathname === '/';
  const { scrolledToTop } = useScrollDirection();
  const sectionIds = useMemo(
    () => links.flatMap((link) => (link.url.startsWith('#') ? [link.url.slice(1)] : [])),
    [links],
  );
  const activeId = useActiveSection(sectionIds, isFilm);
  const docked = !isFilm || !scrolledToTop;

  return (
    <header className={`site-chrome${docked ? ' is-docked' : ''}`}>
      <div className="site-chrome-ends">
        <Logo />
        {action}
      </div>

      <nav aria-label="Primary">
        <ul className="nav-capsule">
          {links.map((link) => {
            const isActive = link.url === `#${activeId}`;
            return (
              <li key={link.name}>
                <a
                  href={link.url}
                  aria-current={isActive ? 'true' : undefined}
                  className={`nav-capsule-link${isActive ? ' is-active' : ''}`}
                >
                  {link.name}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
