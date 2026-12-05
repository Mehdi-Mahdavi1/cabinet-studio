'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/visualizer', label: 'ساخت طرح', hideSm: false },
  { href: '/projects', label: 'نمونه‌کارها', hideSm: false },
  { href: '/contact', label: 'تماس', hideSm: true },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <>
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`nav-link${l.hideSm ? ' nav-link-hide-sm' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
