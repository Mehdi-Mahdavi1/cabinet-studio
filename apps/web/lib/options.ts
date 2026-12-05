/** Keep keys in sync with apps/api/src/visualizer/options.ts */
export const STYLES = [
  { key: 'modern', label: 'مدرن و ساده' },
  { key: 'shaker', label: 'شیکر' },
  { key: 'classic', label: 'کلاسیک' },
  { key: 'handleless', label: 'بدون دستگیره' },
] as const;

export const FINISHES = [
  { key: 'white', label: 'سفید مات', color: '#F1F1EE' },
  { key: 'greige', label: 'طوسی گرم', color: '#B9B3A8' },
  { key: 'green', label: 'سبز مات', color: '#3B6A57' },
  { key: 'anthracite', label: 'ذغالی', color: '#3A3F3E' },
  { key: 'oak', label: 'بلوط روشن', color: '#C9A06E' },
  { key: 'walnut', label: 'گردو', color: '#6B4A33' },
] as const;

export const HANDLES = [
  { key: 'none', label: 'بدون دستگیره' },
  { key: 'bar', label: 'میله‌ای فولادی' },
  { key: 'brass', label: 'گرد برنجی' },
  { key: 'black', label: 'میله‌ای مشکی' },
] as const;

export const optionLabel = (
  list: readonly { key: string; label: string }[],
  key: string,
) => list.find((o) => o.key === key)?.label ?? key;
