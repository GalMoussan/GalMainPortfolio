import type { Metadata } from 'next';
import { Film } from '@/components/sequence/Film';
import { ChapterTitle } from '@/components/sequence/ChapterTitle';
import { SERVICES_REEL } from '@/lib/sequenceConfig';
import { getVerticalConfig } from '../_lib/verticals/_registry';
import { packages } from '../_content/packages';
import { Hero } from '../_components/Hero';
import { Packages } from '../_components/Packages';
import { Work } from '../_components/Work';
import { Difference } from '../_components/Difference';
import { Process } from '../_components/Process';
import { Training } from '../_components/Training';
import { Development } from '../_components/Development';
import { AboutGal } from '../_components/AboutGal';
import { FAQ } from '../_components/FAQ';
import { FinalCTA } from '../_components/FinalCTA';

type PageProps = {
  params: { vertical?: string[] };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = params.vertical?.[0]?.replace(/^for-/, '') ?? 'default';
  const config = getVerticalConfig(slug);

  return {
    title: config.seoMeta.title,
    description: config.seoMeta.description,
    keywords: config.seoMeta.keywords,
    openGraph: {
      title: config.seoMeta.title,
      description: config.seoMeta.description,
      type: 'website',
    },
  };
}

/**
 * The services page is one film in five chapters, like the home page: after the opening, the offer
 * and its price, then the proof, how it works, and who builds it.
 */
export default function AIIntegrationPage({ params }: PageProps) {
  const slug = params.vertical?.[0]?.replace(/^for-/, '') ?? 'default';
  const config = getVerticalConfig(slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: config.seoMeta.title,
    description: config.seoMeta.description,
    provider: {
      '@type': 'Person',
      name: 'Gal Moussan',
      jobTitle: 'AI Integration Engineer',
      url: 'https://galmoussan.com',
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
          name: pkg.name,
          description: config.serviceExamples[pkg.example],
        },
        price: String(pkg.priceUSD),
        priceCurrency: 'USD',
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <Film reel={SERVICES_REEL}>
          <Hero config={config} />
          <div className="film-gap" />

          <ChapterTitle reel={SERVICES_REEL} shot="code" />
          <Packages config={config} />
          <div className="film-gap" />

          <ChapterTitle reel={SERVICES_REEL} shot="spark" />
          <Work slugs={config.caseStudySlugs} />
          <div className="film-gap" />
          <Difference scenarios={config.demoScenarios} />
          <div className="film-gap" />

          <ChapterTitle reel={SERVICES_REEL} shot="system" />
          <Process />
          <div className="film-gap" />
          <Training />
          <div className="film-gap" />
          <Development />
          <div className="film-gap" />

          <ChapterTitle reel={SERVICES_REEL} shot="shipped" />
          <AboutGal />
          <div className="film-gap" />
          <FAQ additionalFaqs={config.faqAdditional} />
          <div className="film-gap" />
          <FinalCTA reel={SERVICES_REEL} />
        </Film>
      </main>
    </>
  );
}
