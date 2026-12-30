import type { Metadata } from 'next';
import { Film } from '@/components/sequence/Film';
import { ChapterTitle } from '@/components/sequence/ChapterTitle';
import { FilmReveal } from '@/components/sequence/FilmReveal';
import { SERVICES_REEL, SERVICES_REVEALS, type Reel } from '@/lib/sequenceConfig';
import { SERVICES_PATH, SHARE_IMAGES, SITE_URL, type Locale } from '@/lib/site';
import { packageCopy, packages } from '../_content/packages';
import { ui } from '../_content/ui';
import type { VerticalConfig } from '../_lib/verticals/types';
import { Hero } from './Hero';
import { Packages } from './Packages';
import { Work } from './Work';
import { Difference } from './Difference';
import { Process } from './Process';
import { Training } from './Training';
import { Development } from './Development';
import { AboutGal } from './AboutGal';
import { FAQ } from './FAQ';
import { FinalCTA } from './FinalCTA';

/** The services reel with each language's chapter titles: same footage, same timeline. */
const reels: Record<Locale, Reel> = {
  en: { ...SERVICES_REEL, ...ui.en.film },
  he: { ...SERVICES_REEL, ...ui.he.film },
};

/**
 * Metadata for a services page at `path`. The default vertical exists in every language, so its
 * pages point at each other; a vertical's own page is English only.
 */
export function servicesMetadata(config: VerticalConfig, locale: Locale, path: string): Metadata {
  const translated = path === SERVICES_PATH[locale];
  return {
    title: config.seoMeta.title,
    description: config.seoMeta.description,
    keywords: config.seoMeta.keywords,
    alternates: {
      canonical: path,
      languages: translated ? { en: SERVICES_PATH.en, he: SERVICES_PATH.he, 'x-default': SERVICES_PATH.en } : undefined,
    },
    openGraph: {
      title: config.seoMeta.title,
      description: config.seoMeta.description,
      siteName: 'Gal Moussan',
      locale: locale === 'he' ? 'he_IL' : 'en_US',
      type: 'website',
      images: [SHARE_IMAGES.services],
    },
  };
}

/**
 * The services page is one working day on film, in five chapters stamped with the time: the hook and
 * the demo, the price, the proof, how it works, and who builds it. Cards are glass panes Gal keeps
 * working behind (each card's live status says what he's doing), and three moments play with nothing
 * over them. The hero's picker tunes the rest of the page to the visitor's problem.
 */
export function ServicesPage({ config, locale }: { config: VerticalConfig; locale: Locale }) {
  const reel = reels[locale];
  const t = ui[locale];
  // Hebrew pages are for Israeli buyers, priced in shekels; English ones in dollars.
  const shekels = locale === 'he';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: config.seoMeta.title,
    description: config.seoMeta.description,
    inLanguage: locale,
    provider: {
      '@type': 'Person',
      name: 'Gal Moussan',
      jobTitle: 'AI Integration Engineer',
      url: SITE_URL,
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IL',
      },
    },
    areaServed: {
      '@type': 'Country',
      name: 'Israel',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: config.displayName,
      itemListElement: packages.map((pkg) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: packageCopy[locale][pkg.id].name,
          description: config.serviceExamples[pkg.id],
        },
        price: String(shekels ? pkg.priceILS : pkg.priceUSD),
        priceCurrency: shekels ? 'ILS' : 'USD',
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <Film reel={reel}>
          {/* 09:00 The whiteboard: the hook, then the demo, tuned to the visitor's pick. */}
          <Hero config={config} locale={locale} />
          <div className="film-gap" />
          <Difference scenarios={config.demoScenarios} locale={locale} />
          <div className="film-gap" />

          {/* 10:30 Pick your crew: the price, its match to the pick marked. */}
          <ChapterTitle reel={reel} shot="code" scribble />
          <Packages config={config} locale={locale} />
          <div className="film-gap" />

          {/* 14:00 Something clicks: the proof, then the spark on its own. */}
          <ChapterTitle reel={reel} shot="spark" scribble />
          <Work slugs={config.caseStudySlugs} locale={locale} />
          <FilmReveal from={SERVICES_REVEALS.spark[0]} to={SERVICES_REVEALS.spark[1]} caption={t.reveals.spark} />

          {/* 18:00 It builds itself: how it works, the system assembling, the other ways to work together. */}
          <ChapterTitle reel={reel} shot="system" scribble />
          <Process locale={locale} />
          <FilmReveal from={SERVICES_REVEALS.system[0]} to={SERVICES_REVEALS.system[1]} caption={t.reveals.system} />
          <Training locale={locale} />
          <div className="film-gap" />
          <Development locale={locale} />
          <div className="film-gap" />

          {/* 22:00 Shipped: who builds it, night falls, the questions, then the phone. */}
          <ChapterTitle reel={reel} shot="shipped" scribble />
          <AboutGal locale={locale} />
          <FilmReveal from={SERVICES_REVEALS.night[0]} to={SERVICES_REVEALS.night[1]} caption={t.reveals.night} />
          <FAQ additionalFaqs={config.faqAdditional} />
          <div className="film-gap" />
          <FinalCTA reel={reel} locale={locale} />
        </Film>
      </main>
    </>
  );
}
