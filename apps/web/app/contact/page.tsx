import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'تماس و آدرس کارگاه',
  description: `آدرس، شماره تماس و ساعت کاری ${site.name}. برای اندازه‌گیری در محل و دریافت مشاوره تماس بگیرید.`,
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="container">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          url: `${site.url}/contact`,
          mainEntity: {
            '@type': 'HomeAndConstructionBusiness',
            name: site.name,
            telephone: site.phone,
            address: {
              '@type': 'PostalAddress',
              streetAddress: site.address.street,
              addressLocality: site.address.city,
              addressCountry: site.address.country,
            },
          },
        }}
      />
      <div className="page-head">
        <h1>تماس با ما</h1>
        <p>برای وقت اندازه‌گیری یا مشاوره، تماس بگیرید. اگر طرح ساخته‌اید، تصویرش را همراه داشته باشید.</p>
      </div>

      <div className="panel" style={{ maxWidth: '36rem', marginBlockEnd: '4rem' }}>
        <dl className="facts" style={{ marginBlockStart: 0 }}>
          <div className="fact">
            <dt>تلفن</dt>
            <dd>
              <a href={`tel:${site.phone}`} dir="ltr">{site.phoneDisplay}</a>
            </dd>
          </div>
          <div className="fact">
            <dt>آدرس</dt>
            <dd>
              {site.address.city}، {site.address.street}
            </dd>
          </div>
          <div className="fact">
            <dt>ساعت کاری</dt>
            <dd>{site.hours}</dd>
          </div>
        </dl>
        <div style={{ marginBlockStart: '1.5rem' }}>
          <ButtonLink href="/visualizer" variant="secondary">
            اول طرح را بسازید
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
