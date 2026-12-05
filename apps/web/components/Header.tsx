import Link from 'next/link';
import { site } from '@/lib/site';
import { BrandMark } from './BrandMark';
import { NavLinks } from './NavLinks';
import { ButtonLink } from './ui/Button';

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link href="/" className="brand" aria-label={`${site.name}، صفحه اصلی`}>
          <BrandMark className="brand-mark" />
          <span>{site.name}</span>
        </Link>
        <nav className="nav" aria-label="منوی اصلی">
          <NavLinks />
          <ButtonLink href="/visualizer" size="sm" className="nav-cta">
            طرح را روی آشپزخانه‌ام ببین
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
