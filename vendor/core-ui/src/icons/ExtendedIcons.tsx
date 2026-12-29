import React from 'react';
import type { IconProps } from './types';

function createExtIcon(
  displayName: string,
  renderChildren: () => React.ReactNode,
  defaults?: {
    size?: number | string;
    viewBox?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number | string;
  }
): React.FC<IconProps> {
  const IconComponent: React.FC<IconProps> = ({
    size,
    width,
    height,
    color,
    fill,
    stroke,
    strokeWidth,
    ...rest
  }) => {
    const resolvedSize = size ?? defaults?.size ?? 18;
    const resolvedWidth = width ?? resolvedSize;
    const resolvedHeight = height ?? resolvedSize;
    const resolvedFill = fill ?? defaults?.fill ?? 'none';
    const resolvedStroke = stroke ?? (color || defaults?.stroke || 'currentColor');
    const resolvedStrokeWidth = strokeWidth ?? defaults?.strokeWidth ?? 2;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={resolvedWidth}
        height={resolvedHeight}
        viewBox={defaults?.viewBox ?? '0 0 24 24'}
        fill={resolvedFill}
        stroke={resolvedFill !== 'none' && !defaults?.stroke ? 'none' : resolvedStroke}
        strokeWidth={resolvedStrokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
      >
        {renderChildren()}
      </svg>
    );
  };
  IconComponent.displayName = displayName;
  return IconComponent;
}

export const PackageIcon = createExtIcon('PackageIcon', () => (
  <>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </>
));

export const GridIcon = createExtIcon('GridIcon', () => (
  <>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </>
));

export const Grid3x3Icon = createExtIcon('Grid3x3Icon', () => (
  <>
    <rect x="4" y="4" width="4" height="4" rx="1" />
    <rect x="10" y="4" width="4" height="4" rx="1" />
    <rect x="16" y="4" width="4" height="4" rx="1" />
    <rect x="4" y="10" width="4" height="4" rx="1" />
    <rect x="10" y="10" width="4" height="4" rx="1" />
    <rect x="16" y="10" width="4" height="4" rx="1" />
    <rect x="4" y="16" width="4" height="4" rx="1" />
    <rect x="10" y="16" width="4" height="4" rx="1" />
    <rect x="16" y="16" width="4" height="4" rx="1" />
  </>
));

export const UsersIcon = createExtIcon('UsersIcon', () => (
  <>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </>
));

export const SendIcon = createExtIcon('SendIcon', () => (
  <>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </>
));

export const CameraIcon = createExtIcon('CameraIcon', () => (
  <>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </>
));

export const BarcodeIcon = createExtIcon('BarcodeIcon', () => (
  <>
    <line x1="3" y1="5" x2="3" y2="19" />
    <line x1="8" y1="5" x2="8" y2="19" />
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="17" y1="5" x2="17" y2="19" />
    <line x1="21" y1="5" x2="21" y2="19" />
  </>
));

export const ScanIcon = createExtIcon('ScanIcon', () => (
  <>
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
  </>
));

export const ColumnsIcon = createExtIcon('ColumnsIcon', () => (
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <line x1="15" y1="3" x2="15" y2="21" />
  </>
));

export const SidebarIcon = createExtIcon('SidebarIcon', () => (
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
  </>
));

export const DollarSignIcon = createExtIcon('DollarSignIcon', () => (
  <>
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </>
));

export const CodeIcon = createExtIcon('CodeIcon', () => (
  <>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </>
));

export const ShoppingBagIcon = createExtIcon('ShoppingBagIcon', () => (
  <>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </>
));

export const ShoppingCartIcon = createExtIcon('ShoppingCartIcon', () => (
  <>
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </>
));

export const MapPinIcon = createExtIcon('MapPinIcon', () => (
  <>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </>
));

export const CreditCardIcon = createExtIcon('CreditCardIcon', () => (
  <>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </>
));

export const LogOutIcon = createExtIcon('LogOutIcon', () => (
  <>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </>
));

export const ActivityIcon = createExtIcon('ActivityIcon', () => (
  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
));

export const PulseIcon = createExtIcon('PulseIcon', () => (
  <path d="M3 12h3l3-9 4 18 3-9h5" />
));

export const WifiIcon = createExtIcon('WifiIcon', () => (
  <>
    <path d="M5 12.55a11 11 0 0 1 14 0" />
    <path d="M9 16.55a6 6 0 0 1 6 0" />
    <circle cx="12" cy="20" r="1.5" fill="currentColor" />
  </>
));

export const SlidersIcon = createExtIcon('SlidersIcon', () => (
  <>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </>
));

export const PlusCircleIcon = createExtIcon('PlusCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </>
));

export const MinusCircleIcon = createExtIcon('MinusCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </>
));

export const XCircleIcon = createExtIcon('XCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </>
));

export const PowerIcon = createExtIcon('PowerIcon', () => (
  <>
    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
    <line x1="12" y1="2" x2="12" y2="12" />
  </>
));

export const RocketIcon = createExtIcon('RocketIcon', () => (
  <>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </>
));

export const BriefcaseIcon = createExtIcon('BriefcaseIcon', () => (
  <>
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </>
));

export const NewspaperIcon = createExtIcon('NewspaperIcon', () => (
  <>
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
    <path d="M18 14h-8" />
    <path d="M15 18h-5" />
    <path d="M10 6h8v4h-8V6Z" />
  </>
));

export const HashIcon = createExtIcon('HashIcon', () => (
  <>
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </>
));

export const AlignLeftIcon = createExtIcon('AlignLeftIcon', () => (
  <>
    <line x1="21" y1="10" x2="3" y2="10" />
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="14" x2="3" y2="14" />
    <line x1="21" y1="18" x2="3" y2="18" />
  </>
));

export const MonitorIcon = createExtIcon('MonitorIcon', () => (
  <>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </>
));

export const SmartphoneIcon = createExtIcon('SmartphoneIcon', () => (
  <>
    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </>
));

export const AndroidIcon = createExtIcon(
  'AndroidIcon',
  () => (
    <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993 0 .5511-.4483.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1367 1.0989L4.841 5.4467a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3435-4.1021-2.6892-7.5743-6.1185-9.4396" />
  ),
  { fill: 'currentColor' }
);

export const EmptyBoxIllustration = createExtIcon(
  'EmptyBoxIllustration',
  () => (
    <>
      <circle cx="60" cy="60" r="50" fill="#f8fafc" />
      <path d="M35 45 L60 30 L85 45 L85 75 L60 90 L35 75 Z" fill="#ebf2ff" stroke="#bfdbfe" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M35 45 L60 60 L85 45 M60 60 L60 90" fill="none" stroke="#93c5fd" strokeWidth="2" />
    </>
  ),
  { size: 120, viewBox: '0 0 120 120', fill: 'none', stroke: 'none' }
);

export const BellIcon = createExtIcon('BellIcon', () => (
  <>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </>
));

export const GlobeIcon = createExtIcon('GlobeIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </>
));

export const HomeIcon = createExtIcon('HomeIcon', () => (
  <>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </>
));

export const ZapIcon = createExtIcon('ZapIcon', () => (
  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
));

export const ShieldIcon = createExtIcon('ShieldIcon', () => (
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
));

export const QrCodeIcon = createExtIcon('QrCodeIcon', () => (
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <rect x="7" y="7" width="3" height="3" />
    <rect x="14" y="7" width="3" height="3" />
    <rect x="7" y="14" width="3" height="3" />
    <rect x="14" y="14" width="3" height="3" />
  </>
));

export const AlertCircleIcon = createExtIcon('AlertCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </>
));

export const VerifiedCheckIcon = createExtIcon(
  'VerifiedCheckIcon',
  () => (
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
  ),
  { fill: 'currentColor' }
);

export const ChevronsDownIcon = createExtIcon('ChevronsDownIcon', () => (
  <>
    <polyline points="7 13 12 18 17 13" />
    <polyline points="7 6 12 11 17 6" />
  </>
));

export const LayoutDashboardIcon = createExtIcon('LayoutDashboardIcon', () => (
  <>
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </>
));

