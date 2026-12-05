import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/api';
import { site } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/visualizer`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${site.url}/projects`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    ...projects.map((p) => ({
      url: `${site.url}/projects/${encodeURIComponent(p.slug)}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
