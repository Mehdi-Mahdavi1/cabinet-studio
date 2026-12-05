'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), password: data.get('password') }),
      });
      if (!res.ok) {
        setError((await res.json().catch(() => null))?.message ?? 'ورود ناموفق بود.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('اتصال برقرار نشد. دوباره امتحان کنید.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <form className="panel login-card" onSubmit={onSubmit}>
        <h1 style={{ fontSize: '1.6rem' }}>ورود به پنل مدیریت</h1>
        <div className="field">
          <label className="field-label" htmlFor="email">ایمیل</label>
          <input id="email" name="email" type="email" className="input" dir="ltr" autoComplete="username" required />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="password">رمز عبور</label>
          <input id="password" name="password" type="password" className="input" dir="ltr" autoComplete="current-password" required minLength={8} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <Button type="submit" loading={loading}>
          {loading ? 'در حال ورود' : 'ورود'}
        </Button>
      </form>
    </div>
  );
}
