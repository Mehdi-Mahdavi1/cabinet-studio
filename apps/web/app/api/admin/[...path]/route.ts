import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE } from '@/lib/admin';
import { api } from '@/lib/site';

/**
 * Authenticated pass-through to the Nest API. The browser never sees the JWT:
 * it lives in an httpOnly cookie and is attached here.
 * Only an allow-list of API areas can be reached.
 */
const ALLOWED = ['visualizer', 'projects'];

async function forward(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!ALLOWED.includes(path[0])) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const headers = new Headers({ authorization: `Bearer ${token}` });
  const type = req.headers.get('content-type');
  if (type) headers.set('content-type', type);

  const hasBody = req.method !== 'GET' && req.method !== 'DELETE';
  const upstream = await fetch(`${api.server}/api/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`, {
    method: req.method,
    headers,
    body: hasBody ? req.body : undefined,
    // @ts-expect-error: required by Node's fetch when streaming a request body
    duplex: hasBody ? 'half' : undefined,
    cache: 'no-store',
  });

  // Public pages are cached (ISR). Purge them as soon as the portfolio changes.
  if (path[0] === 'projects' && req.method !== 'GET' && upstream.ok) {
    revalidatePath('/', 'layout');
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: { 'content-type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}

export { forward as GET, forward as POST, forward as DELETE };
