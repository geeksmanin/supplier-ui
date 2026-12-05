import React, { useId } from 'react';

export interface CustomerProfile3DIconProps {
  width?: string | number;
  height?: string | number;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Customer-facing 3D My Profile icon featuring an Apple-HIG beveled emerald-teal
 * squircle plate, glossy layered bust silhouette, and verified badge accent.
 */
export const CustomerProfile3DIcon: React.FC<CustomerProfile3DIconProps> = ({
  width = '100%',
  height = '100%',
  size,
  className,
  style,
}) => {
  const w = size ?? width;
  const h = size ?? height;
  const uid = useId().replace(/:/g, '');

  const idDrop = `cpDrop_${uid}`;
  const idBevel = `cpBevel_${uid}`;
  const idFace = `cpFace_${uid}`;
  const idFlare = `cpFlare_${uid}`;
  const idRim = `cpRim_${uid}`;
  const idHead = `cpHead_${uid}`;
  const idTorso = `cpTorso_${uid}`;
  const idShadow = `cpShadow_${uid}`;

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
        <radialGradient id={idDrop} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={idBevel} x1="64" y1="20" x2="64" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={idFace} x1="20" y1="14" x2="108" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="45%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id={idFlare} x1="24" y1="16" x2="104" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={idRim} x1="64" y1="16" x2="64" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0F766E" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={idHead} x1="50" y1="30" x2="78" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
        <linearGradient id={idTorso} x1="36" y1="64" x2="92" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D1FAE5" />
        </linearGradient>
        <filter id={idShadow} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#064E3B" floodOpacity="0.32" />
        </filter>
      </defs>

      <ellipse cx="64" cy="116" rx="42" ry="7" fill={`url(#${idDrop})`} />
      <rect x="18" y="20" width="92" height="92" rx="28" fill={`url(#${idBevel})`} />
      <rect x="18" y="16" width="92" height="92" rx="28" fill={`url(#${idFace})`} filter={`url(#${idShadow})`} />
      <rect x="19" y="17" width="90" height="90" rx="27" stroke={`url(#${idRim})`} strokeWidth="1.5" fill="none" />
      <path d="M 28 20 C 48 17, 80 17, 100 20 C 103 24, 96 34, 82 38 C 54 44, 32 36, 28 20 Z" fill={`url(#${idFlare})`} />

      <g filter={`url(#${idShadow})`}>
        {/* 3D Glossy User Head */}
        <circle cx="64" cy="47" r="14.5" fill={`url(#${idHead})`} />
        <ellipse cx="59" cy="40" rx="5" ry="2.5" fill="#FFFFFF" opacity="0.85" />

        {/* 3D Layered Torso / Card Bust */}
        <path
          d="M 38 89 C 38 72, 49 66, 64 66 C 79 66, 90 72, 90 89 C 90 92, 87 94, 84 94 H 44 C 41 94, 38 92, 38 89 Z"
          fill={`url(#${idTorso})`}
        />

        {/* Subtle ID Card Badge Accent */}
        <circle cx="84" cy="84" r="9.5" fill="#F59E0B" />
        <circle cx="84" cy="84" r="7.5" fill="#FBBF24" />
        <path
          d="M 80.5 84 L 83 86.5 L 87.5 81.5"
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
