'use client';

import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScrollDirection } from '@/hooks/useScrollDirection';

const sectionLinks = [
  { name: 'About', url: '#about', id: 'about' },
  { name: 'Experience', url: '#jobs', id: 'jobs' },
  { name: 'Work', url: '#projects', id: 'projects' },
  { name: 'Contact', url: '#contact', id: 'contact' },
] as const;

const SECTION_IDS = sectionLinks.map((link) => link.id);

// Section links are plain in-page anchors: the browser jumps straight to the section and the film
// cuts to its frame. A smooth scroll would fast-forward through hundreds of frames on the way.

export function Nav() {
  const pathname = usePathname();
  const { scrolledToTop } = useScrollDirection();
  const activeId = useActiveSection(SECTION_IDS);
  const docked = pathname !== '/' || !scrolledToTop;

  return (
    <header className={`site-chrome${docked ? ' is-docked' : ''}`}>
      <div className="site-chrome-ends">
        <Logo />
        <a
          href="/resume.pdf"
          // Dark backing: an outline alone vanishes over the bright video frames.
          className="btn-chip"
          target="_blank"
          rel="noreferrer"
        >
          Resume
        </a>
      </div>

      <nav aria-label="Primary">
        <ul className="nav-capsule">
          {sectionLinks.map((link) => {
            const isActive = activeId === link.id;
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
          <li>
            <a href="/ai-integration" className="nav-capsule-link">
              Services
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
