import type { Metadata } from 'next';
import { SERVICES_PATH } from '@/lib/site';
import { getVerticalConfig } from '../_lib/verticals/_registry';
import { ServicesPage, servicesMetadata } from '../_components/ServicesPage';

type PageProps = {
  params: { vertical?: string[] };
};

const slugOf = (params: PageProps['params']) => params.vertical?.[0]?.replace(/^for-/, '') ?? 'default';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = slugOf(params);
  return servicesMetadata(
    getVerticalConfig(slug, 'en'),
    'en',
    slug === 'default' ? SERVICES_PATH.en : `${SERVICES_PATH.en}/for-${slug}`,
  );
}

/** The English services page, or one of its verticals (/ai-integration/for-<slug>). */
export default function AIIntegrationPage({ params }: PageProps) {
  return <ServicesPage config={getVerticalConfig(slugOf(params), 'en')} locale="en" />;
}
