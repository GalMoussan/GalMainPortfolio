import type { Metadata } from 'next';
import { Film } from '@/components/sequence/Film';
import { ChapterTitle } from '@/components/sequence/ChapterTitle';
import { FilmReveal } from '@/components/sequence/FilmReveal';
import { SERVICES_REEL, SERVICES_REVEALS } from '@/lib/sequenceConfig';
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
import { SHARE_IMAGES, SITE_URL } from '@/lib/site';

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
    alternates: { canonical: slug === 'default' ? '/ai-integration' : `/ai-integration/for-${slug}` },
    openGraph: {
      title: config.seoMeta.title,
      description: config.seoMeta.description,
      siteName: 'Gal Moussan',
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
          {/* 09:00 The whiteboard: the hook, then the demo, tuned to the visitor's pick. */}
          <Hero config={config} />
          <div className="film-gap" />
          <Difference scenarios={config.demoScenarios} />
          <div className="film-gap" />

          {/* 10:30 Pick your crew: the price, its match to the pick marked. */}
          <ChapterTitle reel={SERVICES_REEL} shot="code" scribble />
          <Packages config={config} />
          <div className="film-gap" />

          {/* 14:00 Something clicks: the proof, then the spark on its own. */}
          <ChapterTitle reel={SERVICES_REEL} shot="spark" scribble />
          <Work slugs={config.caseStudySlugs} />
          <FilmReveal from={SERVICES_REVEALS.spark[0]} to={SERVICES_REVEALS.spark[1]} caption="It clicks." />

          {/* 18:00 It builds itself: how it works, the system assembling, the other ways to work together. */}
          <ChapterTitle reel={SERVICES_REEL} shot="system" scribble />
          <Process />
          <FilmReveal from={SERVICES_REVEALS.system[0]} to={SERVICES_REVEALS.system[1]} caption="Now watch it build itself." />
          <Training />
          <div className="film-gap" />
          <Development />
          <div className="film-gap" />

          {/* 22:00 Shipped: who builds it, night falls, the questions, then the phone. */}
          <ChapterTitle reel={SERVICES_REEL} shot="shipped" scribble />
          <AboutGal />
          <FilmReveal from={SERVICES_REVEALS.night[0]} to={SERVICES_REVEALS.night[1]} caption="Lights out. Still running." />
          <FAQ additionalFaqs={config.faqAdditional} />
          <div className="film-gap" />
          <FinalCTA reel={SERVICES_REEL} />
        </Film>
      </main>
    </>
  );
}
