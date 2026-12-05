import Link from 'next/link';
import { site } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p style={{ fontWeight: 850, fontSize: '1.15rem' }}>{site.name}</p>
          <p className="muted" style={{ marginBlockStart: '0.5rem', maxWidth: '24rem' }}>
            {site.tagline}. اندازه‌گیری در محل، ساخت در کارگاه و نصب توسط تیم خودمان.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: '1rem' }}>صفحه‌ها</h2>
          <ul className="footer-list">
            <li><Link href="/visualizer">ساخت طرح با هوش مصنوعی</Link></li>
            <li><Link href="/projects">نمونه‌کارها</Link></li>
            <li><Link href="/contact">تماس و آدرس</Link></li>
          </ul>
        </div>
        <div>
          <h2 style={{ fontSize: '1rem' }}>تماس</h2>
          <address className="footer-list" style={{ fontStyle: 'normal' }}>
            <a href={`tel:${site.phone}`} dir="ltr" style={{ textAlign: 'right' }}>
              {site.phoneDisplay}
            </a>
            <span>
              {site.address.city}، {site.address.street}
            </span>
            <span>{site.hours}</span>
          </address>
        </div>
      </div>
    </footer>
  );
}
