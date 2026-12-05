import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/admin/LogoutButton';
import { getAdminToken } from '@/lib/admin';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminToken())) redirect('/admin/login');
  return (
    <div className="container" style={{ paddingBlockEnd: '4rem' }}>
      <div className="admin-bar">
        <nav className="nav" aria-label="مدیریت">
          <Link href="/admin" className="nav-link">درخواست‌ها</Link>
          <Link href="/admin/visualizer" className="nav-link">ساخت طرح</Link>
          <Link href="/admin/projects" className="nav-link">نمونه‌کارها</Link>
        </nav>
        <LogoutButton />
      </div>
      {children}
    </div>
  );
}
