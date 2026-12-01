const PATHS: Record<string, string> = {
  dashboard: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  orders: 'M6 2h12l2 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V7zM4 7h16M9 11a3 3 0 006 0',
  products: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  inventory: 'M3 9l9-6 9 6v11H3zM8 20v-7h8v7M8 16h8',
  reports: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  courier: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  externalLink: 'M14 4h6v6M20 4L10 14M18 14v6H4V6h6',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  bell: 'M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 004 0',
  alertTriangle: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  cash: 'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6z',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  trendUp: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  plus: 'M12 5v14M5 12h14',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6',
  checkCircle: 'M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  refresh: 'M3 12a9 9 0 0115-6.7M21 12a9 9 0 01-15 6.7M21 3v6h-6M3 21v-6h6',
  shield: 'M12 3l8 4v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4z',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  chevronRight: 'M9 6l6 6-6 6',
  x: 'M18 6L6 18M6 6l12 12',
}

export default function AdminIcon({
  name,
  size = 21,
  strokeWidth = 1.8,
}: {
  name: keyof typeof PATHS
  size?: number
  strokeWidth?: number
}) {
  const d = PATHS[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}
