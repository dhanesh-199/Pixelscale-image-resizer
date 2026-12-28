export function BrandLogo({ name = 'PixelScale' }: { name?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ps-nav-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#ps-nav-grad)" />
        <path
          d="M18 24V18H24M46 24V18H40M18 40V46H24M46 40V46H40"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="25" y="25" width="14" height="14" rx="3" fill="#FFFFFF" fillOpacity="0.96" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900">
        {name}
      </span>
    </span>
  );
}
