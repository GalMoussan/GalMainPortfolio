'use client';

import { createContext, useContext } from 'react';
import type { Locale } from '@/lib/site';

const LocaleContext = createContext<Locale>('en');

/** The services page's language, for its client components (server components get it as a prop). */
export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** The services page's language; English outside a provider. */
export function useLocale() {
  return useContext(LocaleContext);
}
