'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Visualization } from '@/lib/api';
import { FINISHES, HANDLES, STYLES } from '@/lib/options';
import { api } from '@/lib/site';
import { CompareSlider } from './CompareSlider';
import { Dropzone } from './Dropzone';
import { KitchenIllustration } from './KitchenIllustration';
import { Button, ButtonLink } from './ui/Button';

type Mode = 'customer' | 'admin';
type Job = { id: string; token: string };

const STORAGE_KEY = 'cabinet:job';
const POLL_MS = 2500;
const GIVE_UP_MS = 4 * 60_000;

async function errorMessage(res: Response) {
  try {
    const body = await res.json();
    const m = body?.message;
    return Array.isArray(m) ? m[0] : (m as string) || 'خطایی رخ داد. دوباره امتحان کنید.';
  } catch {
    return 'خطایی رخ داد. دوباره امتحان کنید.';
  }
}

export function VisualizerTool({ mode }: { mode: Mode }) {
  const [kitchen, setKitchen] = useState<File | null>(null);
  const [kitchenUrl, setKitchenUrl] = useState<string | null>(null);
  const [ratio, setRatio] = useState('4 / 3');
  const [reference, setReference] = useState<File | null>(null);
  const [referenceUrl, setReferenceUrl] = useState<string | null>(null);

  const [style, setStyle] = useState<string>(STYLES[0].key);
  const [finish, setFinish] = useState<string>(FINISHES[0].key);
  const [handle, setHandle] = useState<string>(HANDLES[1].key);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [result, setResult] = useState<Visualization | null>(null);
  const [downloading, setDownloading] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);

  // Object URLs for previews. Revoke on change so big photos don't pile up in memory.
  useEffect(() => {
    if (!kitchen) return setKitchenUrl(null);
    const url = URL.createObjectURL(kitchen);
    setKitchenUrl(url);
    const img = new Image();
    img.onload = () => setRatio(`${img.naturalWidth} / ${img.naturalHeight}`);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [kitchen]);

  useEffect(() => {
    if (!reference) return setReferenceUrl(null);
    const url = URL.createObjectURL(reference);
    setReferenceUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [reference]);

  // Resume a job after a refresh.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setJob(JSON.parse(saved));
    } catch {
      /* storage unavailable: nothing to resume */
    }
  }, []);

  // Poll until done/failed.
  useEffect(() => {
    if (!job) return;
    const ctrl = new AbortController();
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      try {
        const res = await fetch(
          `${api.public}/api/visualizer/${job.id}?token=${encodeURIComponent(job.token)}`,
          { signal: ctrl.signal, cache: 'no-store' },
        );
        if (!res.ok) throw new Error(String(res.status));
        const data: Visualization = await res.json();
        setResult(data);
        if (data.status === 'done' || data.status === 'failed') return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        if ((err as Error).message === '404' || (err as Error).message === '403') {
          sessionStorage.removeItem(STORAGE_KEY);
          setJob(null);
          return;
        }
      }
      if (Date.now() - startedAt > GIVE_UP_MS) {
        setResult((r) =>
          r ? { ...r, status: 'failed', error: 'پردازش بیش از حد طول کشید. دوباره امتحان کنید.' } : r,
        );
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };
    tick();
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [job]);

  const working = Boolean(job) && (!result || result.status === 'queued' || result.status === 'processing');
  const done = result?.status === 'done' && Boolean(result.resultUrl);
  const failed = result?.status === 'failed';

  const reset = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setJob(null);
    setResult(null);
    setFormError(null);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    if (!kitchen) return setFormError('اول عکس آشپزخانه را انتخاب کنید.');

    const form = new FormData(e.currentTarget);
    // The preview inputs are only UI; the real files are held in state.
    form.delete('kitchen-preview');
    form.delete('reference-preview');
    for (const k of ['style-choice', 'finish-choice', 'handle-choice']) form.delete(k);
    form.set('kitchen', kitchen);
    if (reference) form.set('reference', reference);
    else form.delete('reference');
    form.set('style', style);
    form.set('finish', finish);
    form.set('handle', handle);
    for (const key of ['notes', 'contactName', 'contactPhone']) {
      if (!String(form.get(key) ?? '').trim()) form.delete(key);
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'admin' ? '/api/admin/visualizer' : `${api.public}/api/visualizer`;
      const res = await fetch(endpoint, { method: 'POST', body: form });
      if (!res.ok) {
        setFormError(
          res.status === 429
            ? 'تعداد درخواست‌ها زیاد بود. چند دقیقه دیگر دوباره امتحان کنید.'
            : await errorMessage(res),
        );
        return;
      }
      const created: Job = await res.json();
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(created));
      setResult(null);
      setJob(created);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      stageRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    } catch {
      setFormError('اتصال به سرور برقرار نشد. اینترنت را بررسی کنید و دوباره امتحان کنید.');
    } finally {
      setSubmitting(false);
    }
  }

  async function download() {
    if (!result?.resultUrl) return;
    setDownloading(true);
    try {
      const blob = await (await fetch(result.resultUrl)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kitchen-design.webp';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      window.open(result.resultUrl, '_blank', 'noopener');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="visualizer-layout">
      <form className="form" onSubmit={onSubmit} noValidate>
        <fieldset className="fieldset" disabled={working}>
          <legend className="legend">عکس آشپزخانه</legend>
          <Dropzone
            name="kitchen-preview"
            title="عکس را اینجا بیندازید یا انتخاب کنید"
            hint="JPG، PNG یا WebP، حداکثر ۱۰ مگابایت. از روبه‌رو و با نور کافی بگیرید."
            preview={kitchenUrl}
            required
            onFile={setKitchen}
            onError={setFormError}
          />
        </fieldset>

        <fieldset className="fieldset" disabled={working}>
          <legend className="legend">مدل در</legend>
          <div className="choices">
            {STYLES.map((o) => (
              <label className="choice" key={o.key}>
                <input type="radio" name="style-choice" checked={style === o.key} onChange={() => setStyle(o.key)} />
                <span className="choice-body">{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="fieldset" disabled={working}>
          <legend className="legend">رنگ و پوشش</legend>
          <div className="choices">
            {FINISHES.map((o) => (
              <label className="choice" key={o.key}>
                <input type="radio" name="finish-choice" checked={finish === o.key} onChange={() => setFinish(o.key)} />
                <span className="choice-body">
                  <span className="swatch" style={{ background: o.color }} aria-hidden="true" />
                  {o.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="fieldset" disabled={working}>
          <legend className="legend">دستگیره</legend>
          <div className="choices">
            {HANDLES.map((o) => (
              <label className="choice" key={o.key}>
                <input type="radio" name="handle-choice" checked={handle === o.key} onChange={() => setHandle(o.key)} />
                <span className="choice-body">{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="fieldset" disabled={working}>
          <legend className="legend">طرح دلخواه (اختیاری)</legend>
          <p className="hint">اگر عکسی از کابینت مورد علاقه‌تان دارید، اینجا بگذارید تا هوش مصنوعی به آن نزدیک شود.</p>
          <Dropzone
            small
            name="reference-preview"
            title="افزودن عکس طرح دلخواه"
            preview={referenceUrl}
            onFile={setReference}
            onError={setFormError}
          />
          {reference && (
            <Button variant="quiet" size="sm" onClick={() => setReference(null)} style={{ justifySelf: 'start' }}>
              حذف عکس طرح
            </Button>
          )}
          <div className="field">
            <label className="field-label" htmlFor="notes">توضیح بیشتر</label>
            <textarea
              id="notes"
              name="notes"
              className="textarea"
              maxLength={400}
              placeholder="مثلاً: کابینت‌های بالا تا سقف باشد"
            />
          </div>
        </fieldset>

        {mode === 'customer' && (
          <fieldset className="fieldset" disabled={working}>
            <legend className="legend">برای مشاوره رایگان (اختیاری)</legend>
            <p className="hint">اگر شماره بگذارید، بعد از دیدن طرح برای اندازه‌گیری با شما تماس می‌گیریم. شماره فقط برای همین کار استفاده می‌شود.</p>
            <div className="form-row">
              <div className="field">
                <label className="field-label" htmlFor="contactName">نام</label>
                <input id="contactName" name="contactName" className="input" autoComplete="name" maxLength={80} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="contactPhone">شماره موبایل</label>
                <input
                  id="contactPhone"
                  name="contactPhone"
                  className="input"
                  dir="ltr"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="09123456789"
                />
              </div>
            </div>
          </fieldset>
        )}

        <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
          {formError && (
            <p className="error" role="alert">
              {formError}
            </p>
          )}
          <Button type="submit" loading={submitting} disabled={working}>
            {submitting ? 'در حال ارسال' : working ? 'در حال ساخت طرح' : 'ساخت طرح'}
          </Button>
        </div>
      </form>

      <aside className="visualizer-aside" ref={stageRef} aria-live="polite" aria-label="نتیجه">
        {working && (
          <div className="stage stage-working">
            {result?.kitchenUrl || kitchenUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={result?.kitchenUrl ?? kitchenUrl!} alt="عکس آشپزخانه شما" />
            ) : (
              <div style={{ aspectRatio: '4 / 3' }} />
            )}
            <div className="stage-sweep" />
            <p className="stage-caption">در حال ساخت طرح جدید. معمولاً کمتر از یک دقیقه طول می‌کشد.</p>
          </div>
        )}

        {done && result && (
          <div className="reveal">
            <CompareSlider
              intro
              aspectRatio={ratio}
              before={
                // eslint-disable-next-line @next/next/no-img-element
                <img src={result.kitchenUrl} alt="آشپزخانه شما با کابینت فعلی" />
              }
              after={
                // eslint-disable-next-line @next/next/no-img-element
                <img src={result.resultUrl!} alt="آشپزخانه شما با کابینت طرح جدید" />
              }
            />
            <div className="result-actions">
              <Button onClick={download} loading={downloading}>
                دانلود تصویر
              </Button>
              <Button variant="secondary" onClick={reset}>
                ساخت طرح دیگر
              </Button>
              {mode === 'customer' && (
                <ButtonLink href="/contact" variant="quiet">
                  وقت اندازه‌گیری
                </ButtonLink>
              )}
            </div>
            <p className="hint" style={{ marginBlockStart: '1rem' }}>
              این تصویر را هوش مصنوعی ساخته و ممکن است با نتیجه نهایی تفاوت داشته باشد. اندازه‌ها بعد از بازدید در محل قطعی می‌شود.
            </p>
          </div>
        )}

        {failed && (
          <div className="panel" style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
            <h2 style={{ fontSize: '1.25rem' }}>طرح ساخته نشد</h2>
            <p className="error" role="alert">{result?.error}</p>
            <Button onClick={reset}>دوباره امتحان کنید</Button>
          </div>
        )}

        {!job && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <CompareSlider
              aspectRatio="8 / 5"
              before={<KitchenIllustration variant="before" />}
              after={<KitchenIllustration variant="after" />}
              label="نمونه مقایسه قبل و بعد"
            />
            <p className="hint">نمونه: نتیجه شما هم به همین شکل کنار عکس خودتان نمایش داده می‌شود.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
