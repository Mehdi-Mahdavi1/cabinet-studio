import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { getProject } from '@/lib/api';
import { site } from '@/lib/site';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(decodeURIComponent(slug));
  if (!project) return { title: 'پروژه پیدا نشد', robots: { index: false } };
  const description = project.description.slice(0, 155);
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${encodeURIComponent(project.slug)}` },
    openGraph: {
      type: 'article',
      title: project.title,
      description,
      images: [{ url: project.image.url, width: project.image.width, height: project.image.height }],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(decodeURIComponent(slug));
  if (!project) notFound();

  const url = `${site.url}/projects/${encodeURIComponent(project.slug)}`;
  const facts = [
    ['چیدمان', project.layout],
    ['جنس', project.material],
    ['شهر', project.city],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <div className="container">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'خانه', item: site.url },
              { '@type': 'ListItem', position: 2, name: 'نمونه‌کارها', item: `${site.url}/projects` },
              { '@type': 'ListItem', position: 3, name: project.title, item: url },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ImageObject',
            name: project.title,
            description: project.description,
            contentUrl: project.image.url,
            uploadDate: project.createdAt,
            creator: { '@type': 'Organization', name: site.name },
          },
        ]}
      />

      <div className="page-head">
        <ol className="breadcrumbs">
          <li><Link href="/">خانه</Link></li>
          <li><Link href="/projects">نمونه‌کارها</Link></li>
          <li aria-current="page">{project.title}</li>
        </ol>
        <h1>{project.title}</h1>
      </div>

      <div className="detail">
        <Image
          className="detail-image"
          src={project.image.url}
          alt={`${project.title}${project.city ? `، ${project.city}` : ''}`}
          width={project.image.width || 1600}
          height={project.image.height || 1200}
          sizes="(min-width: 62rem) 60vw, 100vw"
          priority
        />
        <div>
          <p>{project.description}</p>
          {facts.length > 0 && (
            <dl className="facts">
              {facts.map(([k, v]) => (
                <div className="fact" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div style={{ marginBlockStart: '1.75rem', display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
            <p className="hint">این مدل را در آشپزخانه خودتان امتحان کنید.</p>
            <ButtonLink href="/visualizer">ساخت طرح روی آشپزخانه من</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
