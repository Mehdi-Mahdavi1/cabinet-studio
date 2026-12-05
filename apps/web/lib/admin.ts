import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from './site';

export const ADMIN_COOKIE = 'admin_token';

export async function getAdminToken() {
  return (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
}

/** Fetches an admin-only API route from a server component. Redirects to login if the token is missing or rejected. */
export async function adminFetch<T>(path: string): Promise<T> {
  const token = await getAdminToken();
  if (!token) redirect('/admin/login');
  const res = await fetch(`${api.server}/api/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (res.status === 401) redirect('/admin/login');
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}
