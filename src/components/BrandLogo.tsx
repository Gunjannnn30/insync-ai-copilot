export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="logo-bg-g" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#171E30" />
          <stop offset="100%" stopColor="#090B10" />
        </linearGradient>
        <linearGradient id="logo-arc-g" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#logo-bg-g)" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
      <path
        d="M18 32C18 24.268 24.268 18 32 18C35.866 18 39.366 19.567 41.899 22.1"
        stroke="url(#logo-arc-g)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M46 32C46 39.732 39.732 46 32 46C28.134 46 24.634 44.433 22.101 41.9"
        stroke="#34D399"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect x="25.5" y="27" width="3.5" height="10" rx="1.75" fill="#E2E8F0" />
      <rect x="30.5" y="22.5" width="3.5" height="19" rx="1.75" fill="url(#logo-arc-g)" />
      <rect x="35.5" y="28" width="3.5" height="8" rx="1.75" fill="#34D399" />
    </svg>
  );
}
