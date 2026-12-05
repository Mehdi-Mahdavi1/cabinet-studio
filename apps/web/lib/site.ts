/** Single place to edit business info. Used by header, footer, SEO and JSON-LD. */
export const site = {
  name: 'کابینت‌سازی پارسا', // placeholder: replace with the real business name
  tagline: 'طراحی و ساخت کابینت آشپزخانه سفارشی',
  description:
    'ساخت کابینت آشپزخانه سفارشی با اندازه‌گیری در محل و نصب تخصصی. طرح کابینت را پیش از ساخت روی عکس آشپزخانه خودتان ببینید.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  phone: '+982100000000',
  phoneDisplay: '۰۲۱-۰۰۰۰۰۰۰۰',
  address: {
    street: 'خیابان نمونه، پلاک ۰',
    city: 'تهران',
    region: 'تهران',
    country: 'IR',
  },
  hours: 'شنبه تا پنجشنبه، ۹ تا ۱۸',
} as const;

export const api = {
  /** Browser-side base URL */
  public: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  /** Server-side base URL (can point to an internal hostname in Docker) */
  server: process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
} as const;
