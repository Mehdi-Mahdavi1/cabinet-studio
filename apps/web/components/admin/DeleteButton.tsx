'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

/** Two-step delete: first press arms it, second press confirms. No browser confirm() dialogs. */
export function DeleteButton({ path, label = 'حذف' }: { path: string; label?: string }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <Button
      variant="danger"
      loading={loading}
      onClick={async () => {
        if (!armed) {
          setArmed(true);
          setTimeout(() => setArmed(false), 4000);
          return;
        }
        setLoading(true);
        const res = await fetch(`/api/admin/${path}`, { method: 'DELETE' });
        setLoading(false);
        setArmed(false);
        if (res.ok) router.refresh();
      }}
    >
      {armed ? 'مطمئنید؟ دوباره بزنید' : label}
    </Button>
  );
}
