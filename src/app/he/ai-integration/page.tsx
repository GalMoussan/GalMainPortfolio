import type { Metadata } from 'next';
import { SERVICES_PATH } from '@/lib/site';
import { getVerticalConfig } from '@/app/ai-integration/_lib/verticals/_registry';
import { ServicesPage, servicesMetadata } from '@/app/ai-integration/_components/ServicesPage';

const config = getVerticalConfig('default', 'he');

export const metadata: Metadata = servicesMetadata(config, 'he', SERVICES_PATH.he);

/** The services page in Hebrew. */
export default function HebrewServicesPage() {
  return <ServicesPage config={config} locale="he" />;
}
