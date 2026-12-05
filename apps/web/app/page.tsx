import Image from 'next/image';
import Link from 'next/link';
import { CompareSlider } from '@/components/CompareSlider';
import { KitchenIllustration } from '@/components/KitchenIllustration';
import { JsonLd } from '@/components/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { getProjects } from '@/lib/api';
import { site } from '@/lib/site';

export const revalidate = 300;

export default async function HomePage() {
  const projects = (await getProjects()).slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HomeAndConstructionBusiness',
          name: site.name,
          description: site.description,
          url: site.url,
          telephone: site.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: site.address.street,
            addressLocality: site.address.city,
            addressRegion: site.address.region,
            addressCountry: site.address.country,
          },
          areaServed: site.address.city,
          makesOffer: {
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: 'ساخت و نصب کابینت آشپزخانه سفارشی' },
          },
        }}
      />

      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">کابینت آشپزخانه‌تان را پیش از ساخت، در خود آشپزخانه ببینید</h1>
            <p>
              یک عکس از آشپزخانه بفرستید و مدل در، رنگ و دستگیره را انتخاب کنید. کمتر از یک
              دقیقه بعد، همان آشپزخانه را با کابینت جدید می‌بینید.
            </p>
            <div className="hero-actions">
              <ButtonLink href="/visualizer">طرح را روی آشپزخانه‌ام ببین</ButtonLink>
              <ButtonLink href="/projects" variant="secondary">
                نمونه‌کارها
              </ButtonLink>
            </div>
            <p className="hint">
              تصویر ساخته‌شده برای درک کلی طرح است. اندازه‌ها و جزئیات نهایی بعد از اندازه‌گیری
              در محل مشخص می‌شود.
            </p>
          </div>

          <CompareSlider
            intro
            aspectRatio="8 / 5"
            before={<KitchenIllustration variant="before" />}
            after={<KitchenIllustration variant="after" />}
            label="نمونه مقایسه آشپزخانه قبل و بعد از تغییر کابینت"
          />
        </div>
      </section>

      <section className="section" aria-labelledby="how-title" style={{ paddingBlockStart: 0 }}>
        <div className="container">
          <h2 id="how-title">از عکس تا طرح، در سه مرحله</h2>
          <ol className="steps">
            <li className="step">
              <span className="step-index" aria-hidden="true">۱</span>
              <h3>عکس بگیرید</h3>
              <p>آشپزخانه را از روبه‌رو و با نور کافی عکس بگیرید. کابینت‌ها باید کامل در کادر باشند.</p>
            </li>
            <li className="step">
              <span className="step-index" aria-hidden="true">۲</span>
              <h3>طرح را انتخاب کنید</h3>
              <p>مدل در، رنگ و دستگیره را انتخاب کنید، یا عکس طرح دلخواهتان را کنار آن بفرستید.</p>
            </li>
            <li className="step">
              <span className="step-index" aria-hidden="true">۳</span>
              <h3>نتیجه را ببینید</h3>
              <p>تصویر جدید را کنار عکس خودتان مقایسه کنید و اگر پسندیدید، برای اندازه‌گیری وقت بگیرید.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="work-title" style={{ paddingBlockStart: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2 id="work-title">کارهای اخیر</h2>
            {projects.length > 0 && (
              <Link href="/projects" className="btn btn-quiet">
                همه نمونه‌کارها
              </Link>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="empty">
              <p>نمونه‌کارها به‌زودی اینجا اضافه می‌شود. تا آن موقع می‌توانید طرح خودتان را بسازید.</p>
              <ButtonLink href="/visualizer" variant="secondary" size="sm">
                ساخت طرح
              </ButtonLink>
            </div>
          ) : (
            <div className="projects">
              {projects.map((p, i) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="project">
                  <div className="project-media">
                    <Image
                      src={p.image.url}
                      alt={`${p.title}${p.city ? `، ${p.city}` : ''}`}
                      width={p.image.width || 1200}
                      height={p.image.height || 900}
                      sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
                      priority={i < 2}
                    />
                  </div>
                  <p className="project-title">{p.title}</p>
                  <p className="project-meta">{[p.layout, p.material].filter(Boolean).join('، ')}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="spec-title" style={{ paddingBlockStart: 0 }}>
        <div className="container">
          <h2 id="spec-title">ساخت و نصب</h2>
          <dl className="spec">
            <div className="spec-row">
              <dt>بدنه</dt>
              <dd>ورق ام‌دی‌اف و نئوپان ملامینه با لبه‌چسبانی کامل، برش و ساخت دقیق در کارگاه.</dd>
            </div>
            <div className="spec-row">
              <dt>درها</dt>
              <dd>های‌گلاس، ممبران، روکش چوب یا رنگ مات، در مدل‌های ساده، شیکر و کلاسیک.</dd>
            </div>
            <div className="spec-row">
              <dt>یراق‌آلات</dt>
              <dd>لولا و ریل ترمزدار و انواع دستگیره. برند و مدل را در جلسه مشاوره با هم انتخاب می‌کنیم.</dd>
            </div>
            <div className="spec-row">
              <dt>اندازه‌گیری و نصب</dt>
              <dd>اندازه‌گیری در محل، ساخت بر اساس همان اندازه‌ها و نصب توسط تیم خودمان.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section" style={{ paddingBlockStart: 0 }} aria-labelledby="cta-title">
        <div className="container">
          <div className="cta-band">
            <h2 id="cta-title">آشپزخانه‌تان را با کابینت جدید ببینید</h2>
            <p>ساخت طرح رایگان است و نیاز به ثبت‌نام ندارد. اگر طرح را پسندیدید، برای اندازه‌گیری تماس بگیرید.</p>
            <ButtonLink href="/visualizer" variant="on-dark">
              شروع کنید
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
