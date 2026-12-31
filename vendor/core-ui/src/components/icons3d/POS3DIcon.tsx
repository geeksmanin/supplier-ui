import React from 'react';
import { Icon3DProps } from './Location3DIcon';
import {
  CounterExpress3DIcon,
  CounterKiosk3DIcon,
  CounterScanner3DIcon,
  CounterRetail3DIcon,
  CounterCafe3DIcon,
} from './POSCounterVariants3DIcon';
export {
  CounterExpress3DIcon,
  CounterKiosk3DIcon,
  CounterScanner3DIcon,
  CounterRetail3DIcon,
  CounterCafe3DIcon,
};

export interface Counter3DIconProps extends Icon3DProps {
  variant?: 'classic' | 'express' | 'kiosk' | 'scanner' | 'retail' | 'cafe' | string;
  counterCode?: string;
}

/**
 * 1. Classic POS Billing Terminal (Blue / Slate Metallic with Cash Drawer & Keypad)
 */
export const CounterClassic3DIcon: React.FC<Icon3DProps> = ({
  width = '100%',
  height = '100%',
  size,
  style
}) => {
  const w = size ?? width;
  const h = size ?? height;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 140 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', ...style }}
    >
      <defs>
        <linearGradient id="cntClassicBody" x1="25" y1="35" x2="115" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="45%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        <linearGradient id="cntClassicScreen" x1="40" y1="25" x2="100" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        <linearGradient id="cntClassicGlow" x1="45" y1="30" x2="95" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>

        <linearGradient id="cntClassicDrawer" x1="20" y1="105" x2="120" y2="135" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        <linearGradient id="cntClassicGold" x1="90" y1="85" x2="125" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <linearGradient id="cntClassicKey" x1="40" y1="75" x2="90" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient id="cntClassicReceipt" x1="75" y1="10" x2="105" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        <radialGradient id="cntClassicBase" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#1D4ED8" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <filter id="cntClassicShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="70" cy="138" rx="46" ry="10" fill="url(#cntClassicBase)" />
      <rect x="22" y="105" width="96" height="26" rx="6" fill="url(#cntClassicDrawer)" filter="url(#cntClassicShadow)" />
      <rect x="26" y="112" width="88" height="3" rx="1.5" fill="#475569" />
      <circle cx="70" cy="122" r="3" fill="#64748B" />
      <rect x="69" y="122" width="2" height="3" fill="#0F172A" />

      <path
        d="M28 105 L38 48 C39 45 42 42 45 42 L95 42 C98 42 101 45 102 48 L112 105 Z"
        fill="url(#cntClassicBody)"
      />

      <rect x="36" y="24" width="68" height="38" rx="7" fill="url(#cntClassicScreen)" stroke="#475569" strokeWidth="2" />
      <rect x="41" y="29" width="58" height="28" rx="4" fill="#020617" />
      <rect x="46" y="34" width="28" height="4" rx="2" fill="url(#cntClassicGlow)" />
      <rect x="46" y="42" width="48" height="3" rx="1.5" fill="#38BDF8" opacity="0.65" />
      <rect x="46" y="48" width="36" height="3" rx="1.5" fill="#38BDF8" opacity="0.4" />
      <text x="88" y="38" fill="#34D399" fontSize="6" fontWeight="bold" textAnchor="end" fontFamily="monospace">₹8,450</text>

      <path d="M86 16 L100 16 L100 32 L86 32 Z" fill="url(#cntClassicReceipt)" stroke="#CBD5E1" strokeWidth="0.8" />
      <path d="M86 16 L88 14 L90 16 L92 14 L94 16 L96 14 L98 16 L100 14 L100 16" stroke="#94A3B8" strokeWidth="0.8" fill="none" />
      <rect x="89" y="19" width="8" height="1.5" fill="#94A3B8" />
      <rect x="89" y="22" width="6" height="1.5" fill="#94A3B8" />

      {/* Tactile Keypad */}
      <rect x="42" y="72" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="56" y="72" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="70" y="72" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="84" y="72" width="14" height="7" rx="2" fill="#10B981" />

      <rect x="42" y="82" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="56" y="82" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="70" y="82" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="84" y="82" width="14" height="7" rx="2" fill="#EF4444" />

      <rect x="42" y="92" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="56" y="92" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="70" y="92" width="10" height="7" rx="2" fill="url(#cntClassicKey)" />
      <rect x="84" y="92" width="14" height="7" rx="2" fill="#F59E0B" />

      {/* Floating 3D Gold Coin */}
      <g filter="url(#cntClassicShadow)">
        <ellipse cx="106" cy="106" rx="14" ry="14" fill="url(#cntClassicGold)" stroke="#F59E0B" strokeWidth="1.5" />
        <ellipse cx="106" cy="106" rx="10.5" ry="10.5" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeDasharray="2 2" />
        <text x="106" y="110" fill="#78350F" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">₹</text>
      </g>
    </svg>
  );
};

export const POS3DIcon: React.FC<Icon3DProps> = ({
  width = '100%',
  height = '100%',
  size,
  style,
}) => {
  const finalW = size ? `${size}px` : typeof width === 'number' ? `${width}px` : width;
  const finalH = size ? `${size}px` : typeof height === 'number' ? `${height}px` : height;
  return (
    <div
      style={{
        position: 'relative',
        width: finalW,
        height: finalH,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '2%',
          left: '16%',
          right: '16%',
          height: '13%',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.34) 0%, rgba(30, 41, 59, 0.14) 60%, rgba(15, 23, 42, 0) 100%)',
          pointerEvents: 'none',
        }}
      />
      <img
        src="/pos-logo.png"
        alt="POS"
        style={{
          position: 'relative',
          width: '94%',
          height: '94%',
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 6px 10px rgba(15, 23, 42, 0.16))',
        }}
      />
    </div>
  );
};

/**
 * 2. Express Checkout Counter (Vibrant Amber/Orange with Speed Lightning & Fast Scanner)
 */
export const Counter3DIcon: React.FC<Counter3DIconProps> = ({ variant, counterCode, ...props }) => {
  let selected = variant;
  if (!selected && counterCode) {
    const variants = ['classic', 'express', 'kiosk', 'scanner', 'retail', 'cafe'];
    let hash = 0;
    for (let i = 0; i < counterCode.length; i++) {
      hash = (hash << 5) - hash + counterCode.charCodeAt(i);
      hash |= 0;
    }
    const index = Math.abs(hash) % variants.length;
    selected = variants[index];
  }

  switch (selected) {
    case 'express':
      return <CounterExpress3DIcon {...props} />;
    case 'kiosk':
      return <CounterKiosk3DIcon {...props} />;
    case 'scanner':
      return <CounterScanner3DIcon {...props} />;
    case 'retail':
      return <CounterRetail3DIcon {...props} />;
    case 'cafe':
      return <CounterCafe3DIcon {...props} />;
    case 'classic':
    default:
      return <CounterClassic3DIcon {...props} />;
  }
};

/**
 * Standard registry list of 3D Counter Logos for picklists, forms, and preview galleries
 */
export const COUNTER_3D_ICONS_LIST = [
  { id: 'classic', label: 'Classic Billing Terminal', description: 'Traditional register with tactile keypad, cash drawer & gold coins', Component: CounterClassic3DIcon },
  { id: 'express', label: 'Express Checkout', description: 'High-speed checkout with lightning badge & contactless tap', Component: CounterExpress3DIcon },
  { id: 'kiosk', label: 'Self-Service Kiosk', description: 'Vertical glass tower with touch navigation & instant UPI QR', Component: CounterKiosk3DIcon },
  { id: 'scanner', label: 'Optical Scanner Counter', description: 'Ergonomic wireless barcode scanner gun with laser alignment', Component: CounterScanner3DIcon },
  { id: 'retail', label: 'Touchscreen Tablet Counter', description: 'Minimalist aluminum tablet stand with wireless card puck', Component: CounterRetail3DIcon },
  { id: 'cafe', label: 'Cafe & Dining Counter', description: 'Hospitality counter with kitchen bell, order screen & coffee emblem', Component: CounterCafe3DIcon },
];
