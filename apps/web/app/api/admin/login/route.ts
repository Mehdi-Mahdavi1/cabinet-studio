import { NextResponse } from 'next/server';
import { ADMIN_COOKIE } from '@/lib/admin';
import { api } from '@/lib/site';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ message: 'ایمیل و رمز عبور را وارد کنید.' }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${api.server}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: body.email, password: body.password }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ message: 'اتصال به سرور برقرار نشد.' }, { status: 502 });
  }

  if (!upstream.ok) {
    const message =
      upstream.status === 429
        ? 'تعداد تلاش‌ها زیاد بود. یک دقیقه بعد دوباره امتحان کنید.'
        : 'ایمیل یا رمز عبور درست نیست.';
    return NextResponse.json({ message }, { status: upstream.status === 429 ? 429 : 401 });
  }

  const { token } = (await upstream.json()) as { token: string };
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
