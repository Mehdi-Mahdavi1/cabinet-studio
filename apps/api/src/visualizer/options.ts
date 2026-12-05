/**
 * Design options the customer can pick. `prompt` is the English phrase sent to
 * the model; `label` is what the Persian UI shows (kept in sync in apps/web).
 */
export const STYLES = {
  modern: { label: 'مدرن و ساده', prompt: 'modern flat-panel slab cabinet doors with clean lines' },
  shaker: { label: 'شیکر', prompt: 'classic Shaker-style recessed-panel cabinet doors' },
  classic: { label: 'کلاسیک', prompt: 'classic raised-panel cabinet doors with subtle moulding' },
  handleless: { label: 'بدون دستگیره', prompt: 'handleless cabinets with integrated finger-pull grooves' },
} as const;

export const FINISHES = {
  white: { label: 'سفید مات', prompt: 'matte white' },
  greige: { label: 'طوسی گرم', prompt: 'warm greige matte' },
  green: { label: 'سبز مات', prompt: 'deep sage-green matte lacquer' },
  anthracite: { label: 'ذغالی', prompt: 'anthracite charcoal matte' },
  oak: { label: 'چوب بلوط روشن', prompt: 'light natural oak wood veneer with visible grain' },
  walnut: { label: 'چوب گردو', prompt: 'dark walnut wood veneer with visible grain' },
} as const;

export const HANDLES = {
  none: { label: 'بدون دستگیره', prompt: 'no visible handles' },
  bar: { label: 'دستگیره میله‌ای', prompt: 'slim brushed-steel bar handles' },
  brass: { label: 'دستگیره برنجی', prompt: 'small round brushed-brass knobs' },
  black: { label: 'دستگیره مشکی', prompt: 'slim matte-black bar handles' },
} as const;

export type StyleKey = keyof typeof STYLES;
export type FinishKey = keyof typeof FINISHES;
export type HandleKey = keyof typeof HANDLES;

export const styleKeys = Object.keys(STYLES) as StyleKey[];
export const finishKeys = Object.keys(FINISHES) as FinishKey[];
export const handleKeys = Object.keys(HANDLES) as HandleKey[];
