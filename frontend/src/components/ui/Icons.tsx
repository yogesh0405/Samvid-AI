/**
 * Samvid AI — Unified Icon Set
 * Single consistent 1.75px stroke-width rounded inline SVG icon system.
 */
import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

const baseProps = (size: number, props: React.SVGProps<SVGSVGElement>): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  ...props,
});

export const HomeIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h3.5v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5.5h3.5A1.5 1.5 0 0 0 19 19V9.5" />
  </svg>
);

export const FileTextIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6" />
    <path d="M9 17h4" />
  </svg>
);

export const FolderIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

export const ScaleIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 3v18" />
    <path d="M7 21h10" />
    <path d="M5 7h14" />
    <path d="M5 7 2.5 13a3 3 0 0 0 5 0L5 7Z" />
    <path d="M19 7l-2.5 6a3 3 0 0 0 5 0L19 7Z" />
  </svg>
);

export const CalendarIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
    <path d="M8 2.5v4" />
    <path d="M16 2.5v4" />
    <path d="M3 9.5h18" />
  </svg>
);

export const BookOpenIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22z" />
    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2z" />
  </svg>
);

export const UsersIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" />
    <circle cx="10" cy="8" r="3.25" />
    <path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
    <path d="M15.5 4.85a3.25 3.25 0 0 1 0 6.3" />
  </svg>
);

export const ToolIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.4 7.4L6.3 20.7a2 2 0 1 1-2.8-2.8l7.1-7.1a5.5 5.5 0 0 1 7.4-7.4z" />
  </svg>
);

export const CompareIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M16 3h5v5" />
    <path d="M4 7h17" />
    <path d="M8 21H3v-5" />
    <path d="M20 17H3" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const SparklesIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    <path d="M19 3v3" />
    <path d="M20.5 4.5h-3" />
  </svg>
);

export const SamvidLogoIcon: React.FC<IconProps> = ({ size = 36, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    role="img"
    aria-label="Samvid AI"
    {...props}
  >
    <rect width="100" height="100" rx="24" fill="#211D10" />
    <g transform="rotate(-45 50 42)">
      <rect x="30" y="22" width="40" height="24" rx="4" fill="#F9F7F2" />
      <rect x="37" y="22" width="5" height="24" fill="#E3A23A" />
      <rect x="58" y="22" width="5" height="24" fill="#E3A23A" />
      <rect x="46" y="46" width="8" height="38" rx="4" fill="#F9F7F2" />
    </g>
    <rect x="48" y="78" width="36" height="8" rx="3" fill="#E3A23A" />
  </svg>
);

export const AiChatSparkIcon: React.FC<IconProps> = ({ size = 22, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* Clean rounded chat bubble */}
    <path
      d="M20 11.5a7.5 7.5 0 0 1-10.9 6.68L4.5 19.5l1.32-4.2A7.5 7.5 0 1 1 20 11.5Z"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Subtle amber AI sparkle inside bubble */}
    <path
      d="M12.25 7.25c.24 2.15 1.35 3.26 3.5 3.5-2.15.24-3.26 1.35-3.5 3.5-.24-2.15-1.35-3.26-3.5-3.5 2.15-.24 3.26-1.35 3.5-3.5Z"
      fill="var(--accent-amber, #E3A23A)"
    />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ size = 22, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 15V4" />
    <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
    <path d="M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
  </svg>
);

export const GlobeIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3.6 9h16.8" />
    <path d="M3.6 15h16.8" />
    <path d="M12 3a13.5 13.5 0 0 1 0 18" />
    <path d="M12 3a13.5 13.5 0 0 0 0 18" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M6.5 9.5a5.5 5.5 0 1 1 11 0c0 4.5 2 6 2 6H4.5s2-1.5 2-6" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </svg>
);

export const ShieldIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
  </svg>
);

export const AlertTriangleIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="m10.3 4.2-7.1 12.3A1.7 1.7 0 0 0 4.7 19h14.6a1.7 1.7 0 0 0 1.5-2.5L13.7 4.2a1.7 1.7 0 0 0-3.4 0Z" />
    <path d="M12 9.5v4" />
    <path d="M12 16.5h.01" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const CheckCircleIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const PinIcon: React.FC<IconProps> = ({ size = 16, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M14 4.5 19.5 10l-2 2-2.5-.5-4 4v3.5l-1.5 1.5L7 18l-2.5-2.5L6 14h3.5l4-4-.5-2.5z" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M4 7h16" />
    <path d="M9.5 7V4.5h5V7" />
    <path d="M6.5 7 7.5 19a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5l1-12" />
  </svg>
);

export const RotateCcwIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const ArrowUpRightIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const XIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M4 6h16" />
    <path d="M7 12h10" />
    <path d="M10 18h4" />
  </svg>
);

export const MessageSquareIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M20 14a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 4v11" />
    <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
    <path d="M4 19.5h16" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="m8.2 10.9 7.6-4.3" />
    <path d="m8.2 13.1 7.6 4.3" />
  </svg>
);

export const CopyIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const LockIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <rect x="4" y="11" width="16" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)} fill="currentColor" stroke="none">
    <path d="M7.5 5.25a.75.75 0 0 1 1.13-.65l10.5 6.25a.75.75 0 0 1 0 1.3l-10.5 6.25a.75.75 0 0 1-1.13-.65V5.25Z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)} fill="currentColor" stroke="none">
    <rect x="6" y="5" width="4" height="14" rx="1.2" />
    <rect x="14" y="5" width="4" height="14" rx="1.2" />
  </svg>
);

export const PhoneIcon: React.FC<IconProps> = ({ size = 16, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M5.5 4h3l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A14.5 14.5 0 0 1 4 5.5 1.5 1.5 0 0 1 5.5 4Z" />
  </svg>
);

export const StarIcon: React.FC<IconProps> = ({ size = 15, ...props }) => (
  <svg {...baseProps(size, props)} fill="currentColor" stroke="none">
    <path d="M12 2.5l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.06l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.5z" />
  </svg>
);

export const MapPinIcon: React.FC<IconProps> = ({ size = 15, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z" />
    <circle cx="12" cy="11" r="2" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size, props)}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);
