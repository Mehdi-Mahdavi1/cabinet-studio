import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { VisualizerTool } from '@/components/VisualizerTool';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ساخت طرح کابینت روی عکس آشپزخانه خودتان',
  description:
    'عکس آشپزخانه را بفرستید، مدل در، رنگ و دستگیره را انتخاب کنید و با هوش مصنوعی ببینید کابینت جدید در آشپزخانه شما چه شکلی می‌شود. رایگان و بدون ثبت‌نام.',
  alternates: { canonical: '/visualizer' },
};

export default function VisualizerPage() {
  return (
    <div className="container">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'ساخت طرح کابینت آشپزخانه',
          url: `${site.url}/visualizer`,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Web',
          inLanguage: 'fa-IR',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'IRR' },
          provider: { '@type': 'Organization', name: site.name, url: site.url },
        }}
      />
      <div className="page-head">
        <h1>طرح کابینت را روی آشپزخانه خودتان ببینید</h1>
        <p>
          عکس آشپزخانه را بارگذاری کنید و طرح مورد نظرتان را انتخاب کنید. نتیجه کنار عکس خودتان نمایش داده می‌شود تا مقایسه کنید.
        </p>
      </div>
      <VisualizerTool mode="customer" />
    </div>
  );
}
