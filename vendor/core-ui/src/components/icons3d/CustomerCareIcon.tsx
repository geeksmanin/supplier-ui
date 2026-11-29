import React from 'react';

export interface CustomerCareIconProps {
  width?: string | number;
  height?: string | number;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/** Staff-facing 3D Customer Care icon (royal indigo shield & triage queue emblem). */
export const CustomerCareIcon: React.FC<CustomerCareIconProps> = ({
  width = '100%',
  height = '100%',
  size,
  className,
  style,
}) => {
  const w = size ?? width;
  const h = size ?? height;

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <defs>
        <radialGradient id="ccDropShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ccBevelGrad" x1="64" y1="20" x2="64" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="ccFaceGrad" x1="20" y1="14" x2="108" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="40%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="ccGlassFlare" x1="24" y1="16" x2="104" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ccRim" x1="64" y1="16" x2="64" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.3" />
        </linearGradient>
        <filter id="ccGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#1E1B4B" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="64" cy="116" rx="42" ry="7" fill="url(#ccDropShadow)" />
      <rect x="18" y="20" width="92" height="92" rx="28" fill="url(#ccBevelGrad)" />
      <rect x="18" y="16" width="92" height="92" rx="28" fill="url(#ccFaceGrad)" filter="url(#ccGlow)" />
      <rect x="19" y="17" width="90" height="90" rx="27" stroke="url(#ccRim)" strokeWidth="1.5" fill="none" />
      <path d="M 28 20 C 48 17, 80 17, 100 20 C 103 24, 96 34, 82 38 C 54 44, 32 36, 28 20 Z" fill="url(#ccGlassFlare)" />

      {/* Support Shield */}
      <g filter="url(#ccGlow)">
        <path
          d="M 64 36 L 88 45 V 63 C 88 77 77 88 64 93 C 51 88 40 77 40 63 V 45 L 64 36 Z"
          fill="#FFFFFF"
        />
        {/* Triage Queue Lines + Check inside Shield */}
        <rect x="50" y="53" width="20" height="4" rx="2" fill="#2563EB" />
        <rect x="50" y="61" width="14" height="4" rx="2" fill="#60A5FA" />
        <rect x="50" y="69" width="16" height="4" rx="2" fill="#93C5FD" />
        {/* Resolution Check Badge */}
        <circle cx="75" cy="70" r="8" fill="#10B981" />
        <path
          d="M 71.5 70 L 74 72.5 L 78.5 67.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
};
