/** Languages the services page is published in; the rest of the site is English. */
export type Locale = 'en' | 'he';

/** The services page's address in each language. */
export const SERVICES_PATH: Record<Locale, string> = { en: '/ai-integration', he: '/he/ai-integration' };

/** The site's canonical origin: the bare domain redirects here. */
export const SITE_URL = 'https://www.galmoussan.com';

/** Link-preview images (WhatsApp, LinkedIn, X): the opening frame of each page's film, 1200×630. */
export const SHARE_IMAGES = {
  home: { url: '/og/home.jpg', width: 1200, height: 630, alt: 'Gal Moussan' },
  services: { url: '/og/services.jpg', width: 1200, height: 630, alt: 'Gal Moussan planning an AI agent system on a glass board' },
} as const;
