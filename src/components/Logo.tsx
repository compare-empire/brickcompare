/** Our own mark: three stacked bricks (no LEGO logo, no LEGO studs pattern of its marks). */
export function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="18" width="12" height="9" rx="2" fill="#f59f00" />
      <rect x="17" y="18" width="12" height="9" rx="2" fill="#1c7ed6" />
      <rect x="9" y="8" width="14" height="9" rx="2" fill="#e8590c" />
      <rect x="12" y="5" width="3" height="3" rx="1" fill="#e8590c" />
      <rect x="17" y="5" width="3" height="3" rx="1" fill="#e8590c" />
    </svg>
  );
}
