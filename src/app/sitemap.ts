import { MetadataRoute } from 'next';
import { SERVICES_PATH, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/archive`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/cinema-query`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/drop-merge`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/snake`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...(['en', 'he'] as const).map((locale) => ({
      url: `${baseUrl}${SERVICES_PATH[locale]}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      alternates: {
        languages: { en: `${baseUrl}${SERVICES_PATH.en}`, he: `${baseUrl}${SERVICES_PATH.he}` },
      },
    })),
    // Future vertical variations would be added here
    // e.g., /ai-integration/for-real-estate
  ];
}
