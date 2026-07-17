import type { SVGProps } from 'react'

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number
}

function svgProps({ size = 20, className, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    className,
    'aria-hidden': true as const,
    ...rest,
  }
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M20 21a8 8 0 10-16 0M12 11a4 4 0 100-8 4 4 0 000 8z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FlameIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 22c4-2.5 6-6 6-10a6 6 0 00-10-4.5C6 4 4 6.5 4 10c0 4 2 7.5 8 12z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 22c-2-2-3-4.5-3-7 0-2 1-3.5 3-5 2 1.5 3 3 3 5 0 2.5-1 5-3 7z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm-1.2 14.2l-4.5-4.5 1.4-1.4 3.1 3.1 6.1-6.1 1.4 1.4z"
        fill="currentColor"
      />
    </svg>
  )
}

export function CircleIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  )
}

export function XIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M18 6L6 18M6 6l12 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BoltIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function TrophyIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM5 5H3v1a3 3 0 003 3M19 5h2v1a3 3 0 01-3 3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LightbulbIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M9 18h6M10 22h4M12 2a6 6 0 00-3 11v1h6v-1a6 6 0 00-3-11z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function KeyboardIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function MapIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M9 18l-6-3V6l6 3 6-3 6 3v9l-6-3-6 3zM9 18V9M15 6v9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FlagIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M5 21V4M5 4h12l-2 3 2 3H5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChartIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4 20V4M4 20h16M8 16V12M12 16V8M16 16v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function DocumentIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6M8 13h8M8 17h8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
    </svg>
  )
}

export function CommandIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M6 9a3 3 0 106 0 3 3 0 10-6 0zM12 15a3 3 0 106 0 3 3 0 10-6 0zM6 15a3 3 0 106 0 3 3 0 10-6 0z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
    </svg>
  )
}

export function SparklesIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 3l1.2 4.2L17 8l-3.8 1.2L12 14l-1.2-4.8L7 8l3.8-.8L12 3z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  )
}

export function RocketIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 15c3-3 5-7 5-11-4 0-8 2-11 5 0 4 2 8 5 11M9 16l-2 5 3-1 2-2M15 16l2 5-3-1-2-2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9" r="2" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  )
}

export function LinkIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07L11 4M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07L13 20"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function KeyIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="8" cy="15" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path d="M11 12l9-9M16 5l3 3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 3v4M16 3v4M4 11h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M21 12a9 9 0 11-2.64-6.36M21 3v6h-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function TargetIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  )
}

export function HashIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M10 3L8 21M16 3l-2 18M4 9h16M3 15h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function BitcoinIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M9 8h4a2 2 0 010 4H9v4h5M9 12h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HexagonIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function WrenchIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M14.7 6.3a4 4 0 00-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 005.4-5.4l-2.1 2.1-1.4-1.4 2.1-2.1z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function UsersIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path
        d="M12 2l2.9 6.9L22 10l-5.5 4.7L18.2 22 12 18.2 5.8 22l1.7-7.3L2 10l7.1-1.1L12 2z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CodeIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export type SidebarNavIconProps = IconProps & { label: string }

export function SidebarNavIcon({ label, ...props }: SidebarNavIconProps) {
  const icons: Record<string, (p: IconProps) => JSX.Element> = {
    Roadmap: MapIcon,
    Capstone: FlagIcon,
    Profile: UserIcon,
    Sandbox: PlayIcon,
    Leaderboard: ChartIcon,
    Badges: TrophyIcon,
    Docs: DocumentIcon,
    Settings: SettingsIcon,
  }
  const Icon = icons[label] ?? CircleIcon
  return <Icon {...props} />
}

export type BadgeIconId =
  | 'money-mind'
  | 'first-hash'
  | 'bitcoin-foundations'
  | 'protocol-complete'
  | 'lightning-spark'
  | 'lightning-builder'
  | 'open-contributor'

export function BadgeIcon({ badgeId, ...props }: IconProps & { badgeId: string }) {
  const icons: Record<string, (p: IconProps) => JSX.Element> = {
    'money-mind': TargetIcon,
    'first-hash': HashIcon,
    'bitcoin-foundations': BitcoinIcon,
    'protocol-complete': HexagonIcon,
    'lightning-spark': BoltIcon,
    'lightning-builder': WrenchIcon,
    'open-contributor': UsersIcon,
  }
  const Icon = icons[badgeId] ?? StarIcon
  return <Icon {...props} />
}
