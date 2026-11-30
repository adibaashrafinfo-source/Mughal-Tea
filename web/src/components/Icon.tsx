import { content } from '@/lib/content'

interface IconProps {
  name: keyof typeof content.icons
  size?: number
  stroke?: string
  strokeWidth?: number
}

export default function Icon({ name, size = 24, stroke = 'currentColor', strokeWidth = 1.8 }: IconProps) {
  const d = content.icons[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}
