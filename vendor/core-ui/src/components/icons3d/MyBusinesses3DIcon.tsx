import React, { useId } from 'react';

export interface MyBusinesses3DIconProps {
  width?: string | number;
  height?: string | number;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Apple-HIG 3D My Businesses icon featuring an isometric dual-tower enterprise
 * complex and golden-orange verified crest on a warm Samwad-style beveled orange squircle.
 */
export const MyBusinesses3DIcon: React.FC<MyBusinesses3DIconProps> = ({
  width = '100%',
  height = '100%',
  size,
  className,
  style,
}) => {
  const w = size ?? width;
  const h = size ?? height;
  const uid = useId().replace(/:/g, '');

  const idDrop = `mbDrop_${uid}`;
  const idBevel = `mbBevel_${uid}`;
  const idFace = `mbFace_${uid}`;
  const idFlare = `mbFlare_${uid}`;
  const idTowerMain = `mbTowerMain_${uid}`;
  const idTowerSide = `mbTowerSide_${uid}`;
  const idTowerTop = `mbTowerTop_${uid}`;
  const idGlass = `mbGlass_${uid}`;
  const idWing = `mbWing_${uid}`;
  const idDoor = `mbDoor_${uid}`;

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-testid="my-businesses-3d-icon"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <defs>
        <radialGradient id={idDrop} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9A3412" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#9A3412" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={idBevel} x1="64" y1="16" x2="64" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
        <linearGradient id={idFace} x1="18" y1="14" x2="110" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="42%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={idFlare} x1="24" y1="14" x2="104" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={idTowerMain} x1="44" y1="28" x2="44" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFEDD5" />
        </linearGradient>
        <linearGradient id={idTowerSide} x1="68" y1="36" x2="68" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
        <linearGradient id={idTowerTop} x1="36" y1="24" x2="72" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
        <linearGradient id={idWing} x1="78" y1="54" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={idGlass} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={idDoor} x1="54" y1="76" x2="54" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="64" cy="116" rx="44" ry="8" fill={`url(#${idDrop})`} />

      {/* 3D Bevel Base */}
      <rect x="14" y="18" width="100" height="96" rx="26" fill={`url(#${idBevel})`} />

      {/* Main Orange Squircle Face */}
      <rect x="14" y="12" width="100" height="96" rx="26" fill={`url(#${idFace})`} />

      {/* Glossy Top Specular Flare */}
      <path
        d="M40 14 H88 C101.255 14 112 24.745 112 38 V48 C92 56 36 56 16 48 V38 C16 24.745 26.745 14 40 14 Z"
        fill={`url(#${idFlare})`}
      />

      {/* Base Platform Shadow */}
      <ellipse cx="64" cy="97" rx="34" ry="4.5" fill="#9A3412" fillOpacity="0.32" />

      {/* Secondary Dark Slate Wing (Right Tower) */}
      <path d="M68 54 L94 60 V94 H68 Z" fill={`url(#${idWing})`} />
      <path d="M68 54 L94 60 L98 56 L72 50 Z" fill="#334155" />
      {/* Wing Windows */}
      <rect x="75" y="63" width="6" height="6" rx="1.5" fill="#FDBA74" />
      <rect x="84" y="65" width="5" height="5.5" rx="1.5" fill="#FB923C" />
      <rect x="75" y="74" width="6" height="6" rx="1.5" fill="#FDBA74" />
      <rect x="84" y="76" width="5" height="5.5" rx="1.5" fill="#FB923C" />
      <rect x="75" y="85" width="6" height="5" rx="1.5" fill="#FED7AA" />

      {/* Primary Isometric Enterprise Tower */}
      {/* Roof */}
      <path d="M32 34 L54 26 L74 34 L52 42 Z" fill={`url(#${idTowerTop})`} />
      {/* Front-Left Illuminated Facade */}
      <path d="M32 34 L52 42 V96 L32 90 Z" fill={`url(#${idTowerMain})`} />
      {/* Front-Right Shaded Facade */}
      <path d="M52 42 L74 34 V94 L52 96 Z" fill={`url(#${idTowerSide})`} />

      {/* Glass Window Rows on Primary Tower */}
      <path d="M36 44 L48 48.5 V54.5 L36 50 Z" fill={`url(#${idGlass})`} />
      <path d="M36 56 L48 60.5 V66.5 L36 62 Z" fill={`url(#${idGlass})`} />
      <path d="M36 68 L48 72.5 V78.5 L36 74 Z" fill={`url(#${idGlass})`} />

      <path d="M56 48.5 L70 43.5 V49.5 L56 54.5 Z" fill="#C2410C" fillOpacity="0.65" />
      <path d="M56 60.5 L70 55.5 V61.5 L56 66.5 Z" fill="#C2410C" fillOpacity="0.65" />
      <path d="M56 72.5 L70 67.5 V73.5 L56 78.5 Z" fill="#C2410C" fillOpacity="0.65" />

      {/* Glowing Entrance Portal */}
      <path d="M48 82 L58 80 V95 L48 96 Z" fill={`url(#${idDoor})`} />

      {/* Rooftop Spire Accent */}
      <line x1="53" y1="22" x2="53" y2="29" stroke="#FFF7ED" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="53" cy="21" r="2.2" fill="#FFFFFF" />
    </svg>
  );
};
