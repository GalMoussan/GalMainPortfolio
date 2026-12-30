import { notFound } from 'next/navigation';
import type { Locale } from '@/lib/site';
import type { VerticalConfig } from './types';
import { defaultVertical } from './default';
import { defaultVerticalHe } from './default.he';

// Registry of all available vertical configurations, per language. Future verticals are added here
// (e.g. ecommerce, clinics); one that isn't translated simply has no Hebrew page.
const verticals: Record<Locale, Record<string, VerticalConfig>> = {
  en: { default: defaultVertical },
  he: { default: defaultVerticalHe },
};

/**
 * Get vertical configuration by slug
 * @param slug - The vertical identifier (e.g., "ecommerce", "default")
 * @param locale - The page's language
 * @returns VerticalConfig for the requested vertical
 * @throws notFound() if slug doesn't exist in registry
 */
export function getVerticalConfig(slug: string, locale: Locale): VerticalConfig {
  const config = verticals[locale][slug];

  if (!config) {
    notFound();
  }

  return config;
}
