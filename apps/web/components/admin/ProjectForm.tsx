'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/Dropzone';

export function ProjectForm() {
  const router = useRouter();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!image) return setError('عکس پروژه را انتخاب کنید.');
    const form = new FormData(e.currentTarget);
    form.delete('image-preview');
    form.set('image', image);
    for (const k of ['city', 'layout', 'material']) if (!String(form.get(k) ?? '').trim()) form.delete(k);

    setLoading(true);
    try {
      const res = await fetch('/api/admin/projects', { method: 'POST', body: form });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const m = body?.message;
        setError(Array.isArray(m) ? m[0] : m || 'ذخیره نشد. دوباره امتحان کنید.');
        return;
      }
      (e.target as HTMLFormElement).reset();
      setImage(null);
      router.refresh();
    } catch {
      setError('اتصال برقرار نشد. دوباره امتحان کنید.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="panel form" onSubmit={onSubmit} noValidate>
      <h2 style={{ fontSize: '1.3rem' }}>افزودن نمونه‌کار</h2>
      <Dropzone
        name="image-preview"
        title="عکس پروژه را انتخاب کنید"
        hint="عکس را با کیفیت خوب و ترجیحاً افقی بگذارید."
        preview={preview}
        required
        onFile={setImage}
        onError={setError}
      />
      <div className="field">
        <label className="field-label" htmlFor="title">عنوان</label>
        <input id="title" name="title" className="input" required minLength={3} maxLength={120} placeholder="مثلاً: کابینت ال‌شکل سبز مات، نیاوران" />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="description">توضیح</label>
        <textarea id="description" name="description" className="textarea" required minLength={10} maxLength={2000} placeholder="چیدمان، جنس، رنگ و هر نکته‌ای که مشتری باید بداند." />
      </div>
      <div className="form-row">
        <div className="field">
          <label className="field-label" htmlFor="layout">چیدمان</label>
          <input id="layout" name="layout" className="input" maxLength={60} placeholder="ال‌شکل" />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="material">جنس</label>
          <input id="material" name="material" className="input" maxLength={80} placeholder="ممبران مات" />
        </div>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="city">شهر</label>
        <input id="city" name="city" className="input" maxLength={60} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <Button type="submit" loading={loading} style={{ justifySelf: 'start' }}>
        {loading ? 'در حال ذخیره' : 'ذخیره نمونه‌کار'}
      </Button>
    </form>
  );
}
