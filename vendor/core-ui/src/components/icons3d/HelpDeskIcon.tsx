import React from 'react';

export interface HelpDeskIconProps {
  width?: string | number;
  height?: string | number;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/** Customer-facing 3D Help Desk icon (warm emerald-teal lifebuoy & support chat emblem). */
export const HelpDeskIcon: React.FC<HelpDeskIconProps> = ({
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
        <radialGradient id="hdDropShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hdBevelGrad" x1="64" y1="20" x2="64" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>
        <linearGradient id="hdFaceGrad" x1="20" y1="14" x2="108" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="45%" stopColor="#059669" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="hdGlassFlare" x1="24" y1="16" x2="104" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hdRim" x1="64" y1="16" x2="64" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0.3" />
        </linearGradient>
        <filter id="hdGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#022C22" floodOpacity="0.3" />
        </filter>
      </defs>

      <ellipse cx="64" cy="116" rx="42" ry="7" fill="url(#hdDropShadow)" />
      <rect x="18" y="20" width="92" height="92" rx="28" fill="url(#hdBevelGrad)" />
      <rect x="18" y="16" width="92" height="92" rx="28" fill="url(#hdFaceGrad)" filter="url(#hdGlow)" />
      <rect x="19" y="17" width="90" height="90" rx="27" stroke="url(#hdRim)" strokeWidth="1.5" fill="none" />
      <path d="M 28 20 C 48 17, 80 17, 100 20 C 103 24, 96 34, 82 38 C 54 44, 32 36, 28 20 Z" fill="url(#hdGlassFlare)" />

      {/* Outer Lifebuoy Ring */}
      <g filter="url(#hdGlow)">
        <circle cx="64" cy="62" r="24" stroke="#FFFFFF" strokeWidth="9" fill="none" />
        {/* Warm coral rescue bands */}
        <path d="M 55 39.5 A 24 24 0 0 1 73 39.5" stroke="#F97316" strokeWidth="9" strokeLinecap="butt" fill="none" />
        <path d="M 55 84.5 A 24 24 0 0 0 73 84.5" stroke="#F97316" strokeWidth="9" strokeLinecap="butt" fill="none" />
        <path d="M 41.5 53 A 24 24 0 0 0 41.5 71" stroke="#F97316" strokeWidth="9" strokeLinecap="butt" fill="none" />
        <path d="M 86.5 53 A 24 24 0 0 1 86.5 71" stroke="#F97316" strokeWidth="9" strokeLinecap="butt" fill="none" />
      </g>

      {/* Friendly Chat Bubble in Center */}
      <g filter="url(#hdGlow)">
        <path
          d="M 53 56 C 53 50, 75 50, 75 56 C 75 62, 69 66, 64 66 L 58 71 L 59 65 C 55 64, 53 60, 53 56 Z"
          fill="#FFFFFF"
        />
        <circle cx="59" cy="58" r="1.8" fill="#059669" />
        <circle cx="64" cy="58" r="1.8" fill="#059669" />
        <circle cx="69" cy="58" r="1.8" fill="#059669" />
      </g>
    </svg>
  );
};
