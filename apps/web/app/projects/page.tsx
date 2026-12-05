import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { getProjects } from '@/lib/api';
import { site } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'نمونه‌کارهای کابینت آشپزخانه',
  description: 'نمونه کابینت‌های ساخته‌شده و نصب‌شده در آشپزخانه‌های واقعی، با جنس، چیدمان و رنگ‌های مختلف.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="container">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'نمونه‌کارهای کابینت آشپزخانه',
          url: `${site.url}/projects`,
          hasPart: projects.slice(0, 20).map((p) => ({
            '@type': 'ImageObject',
            name: p.title,
            contentUrl: p.image.url,
            url: `${site.url}/projects/${encodeURIComponent(p.slug)}`,
          })),
        }}
      />
      <div className="page-head">
        <h1>نمونه‌کارها</h1>
        <p>آشپزخانه‌هایی که ساخته و نصب کرده‌ایم. روی هر پروژه بزنید تا جنس و جزئیات را ببینید.</p>
      </div>

      {projects.length === 0 ? (
        <div className="empty">
          <p>هنوز نمونه‌کاری ثبت نشده است.</p>
          <ButtonLink href="/visualizer" variant="secondary" size="sm">
            طرح خودتان را بسازید
          </ButtonLink>
        </div>
      ) : (
        <div className="projects" style={{ paddingBlockEnd: '4rem' }}>
          {projects.map((p, i) => (
            <Link key={p.id} href={`/projects/${encodeURIComponent(p.slug)}`} className="project">
              <div className="project-media">
                <Image
                  src={p.image.url}
                  alt={`${p.title}${p.city ? `، ${p.city}` : ''}`}
                  width={p.image.width || 1200}
                  height={p.image.height || 900}
                  sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
                  priority={i < 3}
                />
              </div>
              <p className="project-title">{p.title}</p>
              <p className="project-meta">{[p.layout, p.material, p.city].filter(Boolean).join('، ')}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
