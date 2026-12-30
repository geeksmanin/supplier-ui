import React from 'react';

export interface HelpDeskIconProps {
  width?: string | number;
  height?: string | number;
  size?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/** Customer-facing 3D Help Desk icon (friendly customer support lady with professional headset). */
export const HelpDeskIcon: React.FC<HelpDeskIconProps> = ({
  width = '100%',
  height = '100%',
  size,
  className,
  style,
}) => {
  const uid = React.useId().replace(/:/g, '');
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
        {/* Soft ground drop shadow */}
        <radialGradient id={`${uid}-hdLadyDropShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#064E3B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
        </radialGradient>

        {/* 3D Chamfer Bevel base */}
        <linearGradient id={`${uid}-hdLadyBevelGrad`} x1="64" y1="20" x2="64" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        {/* Rich vibrant emerald face tile */}
        <linearGradient id={`${uid}-hdLadyFaceGrad`} x1="20" y1="14" x2="108" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="45%" stopColor="#059669" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>

        {/* Glass gloss flare on top edge */}
        <linearGradient id={`${uid}-hdLadyGlassFlare`} x1="24" y1="16" x2="104" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Outer rim highlight */}
        <linearGradient id={`${uid}-hdLadyRim`} x1="64" y1="16" x2="64" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#064E3B" stopOpacity="0.3" />
        </linearGradient>

        {/* Skin tone gradient with gentle warm lighting */}
        <linearGradient id={`${uid}-hdLadySkin`} x1="56" y1="42" x2="72" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>

        {/* Dark polished professional hair */}
        <linearGradient id={`${uid}-hdLadyHair`} x1="64" y1="30" x2="64" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Uniform blazer collar */}
        <linearGradient id={`${uid}-hdLadyBlazer`} x1="40" y1="78" x2="88" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        {/* Premium Metallic Headset band & earcups */}
        <linearGradient id={`${uid}-hdHeadsetBand`} x1="42" y1="32" x2="86" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Headset cushions (soft emerald-teal cushion) */}
        <linearGradient id={`${uid}-hdEarCushion`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        {/* Soft 3D drop shadow filter */}
        <filter id={`${uid}-hdLadyGlow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#022C22" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* 3D Tile Background */}
      <ellipse cx="64" cy="116" rx="42" ry="7" fill={`url(#${uid}-hdLadyDropShadow)`} />
      <rect x="18" y="20" width="92" height="92" rx="28" fill={`url(#${uid}-hdLadyBevelGrad)`} />
      <rect x="18" y="16" width="92" height="92" rx="28" fill={`url(#${uid}-hdLadyFaceGrad)`} filter={`url(#${uid}-hdLadyGlow)`} />
      <rect x="19" y="17" width="90" height="90" rx="27" stroke={`url(#${uid}-hdLadyRim)`} strokeWidth="1.5" fill="none" />
      <path d="M 28 20 C 48 17, 80 17, 100 20 C 103 24, 96 34, 82 38 C 54 44, 32 36, 28 20 Z" fill={`url(#${uid}-hdLadyGlassFlare)`} />

      {/* ── Lady Support Specialist with Headset ── */}
      <g filter={`url(#${uid}-hdLadyGlow)`}>
        {/* Hair - back layer */}
        <path
          d="M 44 54 C 44 38, 84 38, 84 54 C 84 66, 82 76, 78 78 C 76 72, 74 66, 74 66 L 54 66 C 54 66, 52 72, 50 78 C 46 76, 44 66, 44 54 Z"
          fill={`url(#${uid}-hdLadyHair)`}
        />

        {/* Shoulders / Uniform Collar */}
        <path
          d="M 38 98 C 40 82, 50 78, 64 78 C 78 78, 88 82, 90 98 Z"
          fill={`url(#${uid}-hdLadyBlazer)`}
        />
        {/* Inner teal polo neckline */}
        <path d="M 58 78 L 64 88 L 70 78 Z" fill="#047857" />

        {/* Neck */}
        <rect x="58.5" y="66" width="11" height="13" rx="4" fill={`url(#${uid}-hdLadySkin)`} />

        {/* Face */}
        <ellipse cx="64" cy="56" rx="14" ry="16" fill={`url(#${uid}-hdLadySkin)`} />

        {/* Hair - front bangs / parted side hairstyle */}
        <path
          d="M 50 50 C 51 40, 60 36, 68 37 C 76 38, 78 44, 78 48 C 74 45, 68 44, 62 47 C 56 50, 52 56, 50 58 Z"
          fill="#1E293B"
        />
        <path
          d="M 77 47 C 76 43, 73 39, 68 37 C 72 38, 76 42, 78 48 Z"
          fill="#334155"
        />

        {/* Eyes (friendly, focused) */}
        <ellipse cx="58.5" cy="56" rx="1.5" ry="1.8" fill="#1E293B" />
        <ellipse cx="69.5" cy="56" rx="1.5" ry="1.8" fill="#1E293B" />
        {/* Eye reflections */}
        <circle cx="58" cy="55.3" r="0.6" fill="#FFFFFF" />
        <circle cx="69" cy="55.3" r="0.6" fill="#FFFFFF" />

        {/* Gentle smiling mouth */}
        <path
          d="M 60.5 63.5 Q 64 66.5 67.5 63.5"
          stroke="#EA580C"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Rosy cheeks */}
        <circle cx="55" cy="59.5" r="2.2" fill="#FB7185" opacity="0.35" />
        <circle cx="73" cy="59.5" r="2.2" fill="#FB7185" opacity="0.35" />

        {/* ── Call-Center Headset ── */}
        {/* Headband arch over hair */}
        <path
          d="M 48 54 C 47 36, 81 36, 80 54"
          stroke={`url(#${uid}-hdHeadsetBand)`}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Headband metallic shine overlay */}
        <path
          d="M 54 41 C 60 38, 68 38, 74 41"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />

        {/* Left Ear Cushion (Viewer Left) */}
        <rect x="46" y="50" width="5.5" height="11" rx="2.7" fill={`url(#${uid}-hdEarCushion)`} />
        <rect x="47" y="52" width="2" height="7" rx="1" fill="#64748B" />

        {/* Right Ear Cushion (Viewer Right) */}
        <rect x="76.5" y="50" width="5.5" height="11" rx="2.7" fill={`url(#${uid}-hdEarCushion)`} />
        <rect x="79" y="52" width="2" height="7" rx="1" fill="#64748B" />

        {/* Headset Microphone Boom Arm curving to mouth */}
        <path
          d="M 78 58 Q 80 66 73 68.5 L 67 69"
          stroke="#475569"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Microphone capsule at mouth with indicator light */}
        <rect x="63" y="67.5" width="4.5" height="3" rx="1.5" fill="#0F172A" />
        <circle cx="64" cy="69" r="0.75" fill="#34D399" />
      </g>
    </svg>
  );
};
