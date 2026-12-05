import { DeleteButton } from '@/components/admin/DeleteButton';
import { adminFetch } from '@/lib/admin';
import type { AdminVisualization } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { FINISHES, HANDLES, STYLES, optionLabel } from '@/lib/options';

export const dynamic = 'force-dynamic';

const statusLabel = {
  queued: 'در صف',
  processing: 'در حال ساخت',
  done: 'آماده',
  failed: 'ناموفق',
} as const;

export default async function AdminHome() {
  const items = await adminFetch<AdminVisualization[]>('visualizer/admin/list');

  return (
    <>
      <div className="page-head" style={{ paddingBlock: '2rem 0' }}>
        <h1 style={{ fontSize: '1.8rem' }}>درخواست‌های ساخت طرح</h1>
        <p>آخرین ۲۰۰ درخواست. شماره تماس فقط برای کسانی است که خودشان وارد کرده‌اند.</p>
      </div>

      {items.length === 0 ? (
        <div className="empty">هنوز درخواستی ثبت نشده است.</div>
      ) : (
        <ul className="admin-list">
          {items.map((v) => (
            <li key={v.id} className="admin-item">
              <div className="admin-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.resultUrl ?? v.kitchenUrl} alt="" loading="lazy" />
              </div>
              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className={`badge ${v.status === 'done' ? 'badge-done' : v.status === 'failed' ? 'badge-failed' : ''}`}>
                    {statusLabel[v.status]}
                  </span>
                  <span className="badge">{v.source === 'admin' ? 'ادمین' : 'مشتری'}</span>
                  <span className="muted" style={{ fontSize: '0.9rem' }}>{formatDate(v.createdAt)}</span>
                </div>
                <p>
                  {optionLabel(STYLES, v.style)}، {optionLabel(FINISHES, v.finish)}، {optionLabel(HANDLES, v.handle)}
                </p>
                {v.notes && <p className="muted">{v.notes}</p>}
                {(v.contactName || v.contactPhone) && (
                  <p>
                    {v.contactName}{' '}
                    {v.contactPhone && (
                      <a href={`tel:${v.contactPhone}`} dir="ltr" style={{ fontWeight: 700 }}>
                        {v.contactPhone}
                      </a>
                    )}
                  </p>
                )}
                {v.error && <p className="error">{v.error}</p>}
                <p style={{ display: 'flex', gap: '1rem', fontSize: '0.93rem' }}>
                  <a href={v.kitchenUrl} target="_blank" rel="noopener">عکس اصلی</a>
                  {v.resultUrl && <a href={v.resultUrl} target="_blank" rel="noopener">تصویر ساخته‌شده</a>}
                </p>
              </div>
              <DeleteButton path={`visualizer/admin/${v.id}`} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
