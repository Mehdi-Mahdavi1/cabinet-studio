/** Two cabinet doors, one open a crack. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2" y="3" width="28" height="26" rx="4" fill="var(--green)" />
      <rect x="6" y="7" width="9.5" height="18" rx="1.5" fill="none" stroke="var(--panel)" strokeWidth="1.5" />
      <rect x="17.5" y="7" width="8.5" height="18" rx="1.5" fill="none" stroke="var(--panel)" strokeWidth="1.5" />
      <rect x="13" y="14" width="1.6" height="4" rx="0.8" fill="var(--oak)" />
      <rect x="17.9" y="14" width="1.6" height="4" rx="0.8" fill="var(--oak)" />
    </svg>
  );
}
