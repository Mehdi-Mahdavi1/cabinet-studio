import Image from 'next/image';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { getProjects } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function AdminProjects() {
  const projects = await getProjects();
  return (
    <>
      <div className="page-head" style={{ paddingBlock: '2rem 1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem' }}>نمونه‌کارها</h1>
        <p>هر نمونه‌کار یک صفحه مستقل در سایت و در نقشه سایت (sitemap) می‌شود، پس عنوان و توضیح را دقیق بنویسید.</p>
      </div>
      <div style={{ display: 'grid', gap: '2rem', alignItems: 'start' }}>
        <ProjectForm />
        {projects.length > 0 && (
          <ul className="admin-list" style={{ marginBlockStart: 0 }}>
            {projects.map((p) => (
              <li key={p.id} className="admin-item">
                <div className="admin-thumb">
                  <Image src={p.image.url} alt="" fill sizes="272px" style={{ objectFit: 'cover' }} />
                </div>
                <div>
                  <p style={{ fontWeight: 750 }}>{p.title}</p>
                  <p className="muted">{[p.layout, p.material, p.city].filter(Boolean).join('، ')}</p>
                  <a href={`/projects/${encodeURIComponent(p.slug)}`} target="_blank" rel="noopener" style={{ fontSize: '0.93rem' }}>
                    مشاهده صفحه
                  </a>
                </div>
                <DeleteButton path={`projects/${p.id}`} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
