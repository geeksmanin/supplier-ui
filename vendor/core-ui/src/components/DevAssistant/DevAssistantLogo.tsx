import React from 'react';

export interface DevAssistantLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export const DevAssistantLogo: React.FC<DevAssistantLogoProps> = ({
  size = 44,
  animated = true,
  className = '',
}) => {
  return (
    <span
      className={`geeksman-dev-logo-wrap ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
      aria-label="Geeksman Dev Assistant Logo"
    >
      <style>{`
        @keyframes gdev-orbit-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes gdev-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-1.8px); }
        }
        @keyframes gdev-blink {
          0%, 44%, 48%, 94%, 98%, 100% { transform: scaleY(1); }
          46%, 96% { transform: scaleY(0.12); }
        }
        @keyframes gdev-pin-shimmer {
          0%, 100% { opacity: 0.85; transform: rotate(0deg); }
          50% { opacity: 1; transform: rotate(2.5deg); }
        }
        @keyframes gdev-pulse-glow {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.9; }
        }
        .gdev-anim-orbit {
          transform-origin: 50px 50px;
          animation: gdev-orbit-spin 14s linear infinite;
        }
        .gdev-anim-float {
          animation: gdev-float 3.4s ease-in-out infinite;
        }
        .gdev-anim-blink {
          transform-origin: 50px 39.5px;
          animation: gdev-blink 5.2s ease-in-out infinite;
        }
        .gdev-anim-pin {
          transform-origin: 67px 78px;
          animation: gdev-pin-shimmer 2.8s ease-in-out infinite;
        }
        .gdev-anim-glow {
          animation: gdev-pulse-glow 2.4s ease-in-out infinite;
        }
      `}</style>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gdev-bg-grad" x1="10" y1="8" x2="90" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="60%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#311B24" />
          </linearGradient>
          <linearGradient id="gdev-ring-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="gdev-suit-grad" x1="25" y1="62" x2="75" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6B3D47" />
            <stop offset="100%" stopColor="#46252D" />
          </linearGradient>
          <clipPath id="gdev-circle-clip">
            <circle cx="50" cy="50" r="42" />
          </clipPath>
        </defs>

        {/* Outer Orbital Tech Ring */}
        <circle
          cx="50"
          cy="50"
          r="46.5"
          stroke="url(#gdev-ring-grad)"
          strokeWidth="2.2"
          strokeDasharray="18 7 5 7"
          strokeLinecap="round"
          className={animated ? 'gdev-anim-orbit' : ''}
        />
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="url(#gdev-bg-grad)"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.2"
        />

        {/* Subtle Code Brackets Aura */}
        <g className={animated ? 'gdev-anim-glow' : ''} opacity="0.55">
          <path d="M16 44 L11.5 50 L16 56" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M84 44 L88.5 50 L84 56" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Clipped Character Portrait */}
        <g clipPath="url(#gdev-circle-clip)">
          <g className={animated ? 'gdev-anim-float' : ''}>
            {/* Maroon 3-piece Suit Shoulders & Jacket */}
            <path
              d="M14 96 C15 76 28 67 40 65 L60 65 C72 67 85 76 86 96 Z"
              fill="url(#gdev-suit-grad)"
            />
            {/* Suit Lapels */}
            <path d="M39 65 L45 83 L33 78 Z" fill="#412028" />
            <path d="M61 65 L55 83 L67 78 Z" fill="#412028" />

            {/* White Dress Shirt & Collar */}
            <path d="M40 64 L50 85 L60 64 Z" fill="#F8FAFC" />
            <path d="M40 64 L47 71 L43 62 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
            <path d="M60 64 L53 71 L57 62 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />

            {/* Patterned Crimson Tie */}
            <path d="M48 67 L52 67 L53.6 84 L50 89 L46.4 84 Z" fill="#9F2B3B" />
            <polygon points="47.2,65.5 52.8,65.5 51.6,68.8 48.4,68.8" fill="#881D2B" />
            {/* Subtle tie pattern flecks */}
            <circle cx="49.5" cy="72" r="0.8" fill="#3B0D14" />
            <circle cx="51" cy="76" r="0.9" fill="#3B0D14" />
            <circle cx="49.2" cy="80.5" r="0.8" fill="#3B0D14" />

            {/* Waistcoat V-overlay & Silver Buckle */}
            <path d="M41 75 L50 88 L59 75 L59 95 L41 95 Z" fill="#522D36" />
            <rect x="46.5" y="88.5" width="7" height="3.2" rx="0.8" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.5" />

            {/* Signature Gold Lapel Crest & Chain */}
            <g className={animated ? 'gdev-anim-pin' : ''}>
              <path
                d="M64 76 L69 76 L68.5 80.5 L66.5 82 L64.5 80.5 Z"
                fill="#F59E0B"
                stroke="#FDE68A"
                strokeWidth="0.7"
              />
              <circle cx="74" cy="77.5" r="1.3" fill="#FBBF24" />
              <path
                d="M67 80.5 Q70.5 86.5 74 78.2"
                stroke="#FCD34D"
                strokeWidth="1.05"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Neck */}
            <path d="M43.5 55 L43.5 65.5 Q50 68 56.5 65.5 L56.5 55 Z" fill="#E3AD88" />

            {/* Ears */}
            <ellipse cx="34.2" cy="41.5" rx="2.5" ry="4.2" fill="#E5B08B" />
            <ellipse cx="65.8" cy="41.5" rx="2.5" ry="4.2" fill="#E5B08B" />

            {/* Head */}
            <path
              d="M35 36 C35 24 41.5 19.5 50 19.5 C58.5 19.5 65 24 65 36 C65 48.5 58.5 57.5 50 58 C41.5 57.5 35 48.5 35 36 Z"
              fill="#F3C6A5"
            />
            {/* Subtle Light Beard / Stubble Contour */}
            <path
              d="M36 43 C36.5 51.5 42.5 57.5 50 58 C57.5 57.5 63.5 51.5 64 43 C62.2 49.2 57.2 53.5 50 53.8 C42.8 53.5 37.8 49.2 36 43 Z"
              fill="#332926"
              opacity="0.22"
            />

            {/* Short Styled Dark Hair */}
            <path
              d="M34.5 37 C33.5 27 37.5 17 50 16.5 C62.5 17 66.5 27 65.5 37 C64.2 30.5 61.5 26 57.5 24.5 C53 23 46.5 23.2 42 25 C38 26.5 35.8 30.5 34.5 37 Z"
              fill="#1E242B"
            />
            <path
              d="M41 21.5 C46 18.5 55 18.5 60 22"
              stroke="#334155"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Eyebrows */}
            <path d="M40.2 35.6 Q43.2 34.1 46.4 35.4" stroke="#27272A" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M53.6 35.4 Q56.8 34.1 59.8 35.6" stroke="#27272A" strokeWidth="1.5" strokeLinecap="round" />

            {/* Expressive Eyes with Natural Blink */}
            <g className={animated ? 'gdev-anim-blink' : ''}>
              <ellipse cx="43.4" cy="39.5" rx="2.5" ry="1.8" fill="#FFFFFF" />
              <circle cx="43.5" cy="39.5" r="1.35" fill="#1F2937" />
              <circle cx="44" cy="39" r="0.45" fill="#FFFFFF" />

              <ellipse cx="56.6" cy="39.5" rx="2.5" ry="1.8" fill="#FFFFFF" />
              <circle cx="56.5" cy="39.5" r="1.35" fill="#1F2937" />
              <circle cx="57" cy="39" r="0.45" fill="#FFFFFF" />
            </g>

            {/* Nose */}
            <path d="M50 38.5 L49 44.5 Q50.2 45.6 51.6 44.7" stroke="#C88D68" strokeWidth="1.25" strokeLinecap="round" fill="none" />

            {/* Mustache & Friendly Smile */}
            <path d="M44.5 47.4 Q50 45.6 55.5 47.4" stroke="#2D2422" strokeWidth="1.45" strokeLinecap="round" fill="none" />
            <path d="M45.5 49 Q50 52 54.5 49" fill="#FFFFFF" stroke="#9A5B47" strokeWidth="0.9" strokeLinecap="round" />
            {/* Goatee / Soul patch */}
            <path d="M48.2 53 Q50 54.4 51.8 53" stroke="#332926" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />

            {/* Characteristic Cheek Mole */}
            <circle cx="57.2" cy="50.8" r="0.8" fill="#3F2E28" />
          </g>
        </g>

        {/* Live Status Dot */}
        <circle cx="84" cy="84" r="5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
      </svg>
    </span>
  );
};
