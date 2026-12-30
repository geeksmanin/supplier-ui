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
          50% { transform: translateY(-1.2px); }
        }
        @keyframes gdev-blink {
          0%, 46%, 48.5%, 96%, 98.5%, 100% { transform: scaleY(1); }
          47.2%, 97.2% { transform: scaleY(0.1); }
        }
        @keyframes gdev-pin-shimmer {
          0%, 100% { opacity: 0.9; }
          50% { opacity: 1; filter: drop-shadow(0 0 1.5px rgba(251, 191, 36, 0.7)); }
        }
        .gdev-anim-orbit {
          transform-origin: 50px 50px;
          animation: gdev-orbit-spin 18s linear infinite;
        }
        .gdev-anim-float {
          animation: gdev-float 4s ease-in-out infinite;
        }
        .gdev-anim-blink {
          transform-origin: 50px 39.2px;
          animation: gdev-blink 6s ease-in-out infinite;
        }
        .gdev-anim-pin {
          animation: gdev-pin-shimmer 3.2s ease-in-out infinite;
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
          <radialGradient id="gdev-bg-grad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="65%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <linearGradient id="gdev-ring-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="gdev-skin-grad" x1="50" y1="20" x2="50" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0C2A0" />
            <stop offset="65%" stopColor="#E4AE88" />
            <stop offset="100%" stopColor="#D1956E" />
          </linearGradient>
          <linearGradient id="gdev-neck-grad" x1="50" y1="54" x2="50" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BA7E59" />
            <stop offset="100%" stopColor="#DDA680" />
          </linearGradient>
          <linearGradient id="gdev-suit-grad" x1="20" y1="64" x2="80" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#653640" />
            <stop offset="55%" stopColor="#4F2831" />
            <stop offset="100%" stopColor="#381A21" />
          </linearGradient>
          <linearGradient id="gdev-tie-grad" x1="50" y1="65" x2="50" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9B2C3B" />
            <stop offset="100%" stopColor="#6B1823" />
          </linearGradient>
          <clipPath id="gdev-circle-clip">
            <circle cx="50" cy="50" r="43" />
          </clipPath>
        </defs>

        {/* Precision Orbital Tech Frame */}
        <circle
          cx="50"
          cy="50"
          r="47"
          stroke="url(#gdev-ring-grad)"
          strokeWidth="1.8"
          strokeDasharray="24 8 6 8"
          strokeLinecap="round"
          opacity="0.9"
          className={animated ? 'gdev-anim-orbit' : ''}
        />
        <circle
          cx="50"
          cy="50"
          r="43.5"
          fill="url(#gdev-bg-grad)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />

        {/* Executive Portrait */}
        <g clipPath="url(#gdev-circle-clip)">
          <g className={animated ? 'gdev-anim-float' : ''}>
            {/* Tailored Maroon 3-Piece Suit */}
            <path
              d="M11 98 C13 77 27 67 41 64 L59 64 C73 67 87 77 89 98 Z"
              fill="url(#gdev-suit-grad)"
            />
            {/* Suit Shoulder Seam & Peaked Lapels */}
            <path d="M38 64.5 L46 86 L34 80 L32 72 Z" fill="#3B1B23" />
            <path d="M62 64.5 L54 86 L66 80 L68 72 Z" fill="#3B1B23" />
            <path d="M38 64.5 L46 86" stroke="#7A4450" strokeWidth="0.6" opacity="0.6" />
            <path d="M62 64.5 L54 86" stroke="#7A4450" strokeWidth="0.6" opacity="0.6" />

            {/* Crisp White Dress Shirt & Spread Collar */}
            <path d="M40.5 63.5 L50 84 L59.5 63.5 Z" fill="#F8FAFC" />
            <path d="M40.5 63.5 L47.5 69.5 L43.5 61.5 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
            <path d="M59.5 63.5 L52.5 69.5 L56.5 61.5 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />

            {/* Patterned Crimson Tie */}
            <path d="M48.2 66.5 L51.8 66.5 L53.4 84 L50 89 L46.6 84 Z" fill="url(#gdev-tie-grad)" />
            <polygon points="47.3,65 52.7,65 51.5,68.2 48.5,68.2" fill="#7D1D2A" />
            {/* Subtle dark brocade tie pattern */}
            <path d="M49 71 L51 73 M48.5 76 L51.2 78.5 M49 81 L50.8 83" stroke="#36090F" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />

            {/* Waistcoat V-Front & Silver Buckle */}
            <path d="M41.5 75.5 L50 87.5 L58.5 75.5 L58.5 96 L41.5 96 Z" fill="#4B252E" />
            <rect x="46.8" y="88.8" width="6.4" height="2.8" rx="0.6" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.4" />

            {/* Gold Lapel Crest & Double Chain */}
            <g className={animated ? 'gdev-anim-pin' : ''}>
              <path d="M64.5 76.5 L69 76.5 L68.5 80.5 L66.75 82 L65 80.5 Z" fill="#EAB308" stroke="#FEF08A" strokeWidth="0.55" />
              <circle cx="74" cy="77.8" r="1.1" fill="#FBBF24" />
              <path d="M67.2 80.8 Q70.6 86 74 78.4" stroke="#FCD34D" strokeWidth="0.85" strokeLinecap="round" fill="none" />
              <path d="M67.5 80.2 Q70.8 83.8 73.8 78.2" stroke="#FDE68A" strokeWidth="0.55" strokeLinecap="round" fill="none" opacity="0.8" />
            </g>

            {/* Neck with Realistic Chin Shadow */}
            <path d="M43.8 54.5 L43.8 64.5 Q50 67.5 56.2 64.5 L56.2 54.5 Z" fill="url(#gdev-neck-grad)" />

            {/* Ears */}
            <path d="M35.5 38.5 C33 38.5 32.5 44.5 35.5 45.5" fill="#DDA680" stroke="#C58B65" strokeWidth="0.5" />
            <path d="M64.5 38.5 C67 38.5 67.5 44.5 64.5 45.5" fill="#DDA680" stroke="#C58B65" strokeWidth="0.5" />

            {/* Sculpted Face & Jawline */}
            <path
              d="M35.5 34.5 C35.5 23.5 41.5 19.5 50 19.5 C58.5 19.5 64.5 23.5 64.5 34.5 C64.5 45 60.5 52.5 55.5 55.8 C53.2 57.3 51.5 57.8 50 57.8 C48.5 57.8 46.8 57.3 44.5 55.8 C39.5 52.5 35.5 45 35.5 34.5 Z"
              fill="url(#gdev-skin-grad)"
            />

            {/* Forehead & Cheekbone Subtle Shading */}
            <path d="M37 42.5 C38 49.5 43.2 55.8 50 56.5 C56.8 55.8 62 49.5 63 42.5 C61.2 48.2 56.2 52.2 50 52.5 C43.8 52.2 38.8 48.2 37 42.5 Z" fill="#2A1F1D" opacity="0.22" />

            {/* Well-Groomed Dark Hair with Natural Taper */}
            <path
              d="M34.8 36.5 C34.2 26.5 38 17 50 16.5 C62 17 65.8 26.5 65.2 36.5 C64.2 31.5 62.5 26.8 59.2 25 C55 22.8 45 22.8 40.8 25 C37.5 26.8 35.8 31.5 34.8 36.5 Z"
              fill="#1C2026"
            />
            <path d="M39.5 21.5 C45 18.2 55.5 18.2 60.5 21.8" stroke="#334155" strokeWidth="1" strokeLinecap="round" opacity="0.55" />

            {/* Serious Defined Eyebrows */}
            <path d="M39.5 35.2 Q43.2 33.8 46.8 35" stroke="#1F1B1A" strokeWidth="1.45" strokeLinecap="round" />
            <path d="M53.2 35 Q56.8 33.8 60.5 35.2" stroke="#1F1B1A" strokeWidth="1.45" strokeLinecap="round" />

            {/* Realistic Almond Eyes with Upper Lid Crease */}
            <g className={animated ? 'gdev-anim-blink' : ''}>
              {/* Left Eye */}
              <path d="M40.3 39.2 Q43.4 37.4 46.4 39.2 Q43.4 40.7 40.3 39.2 Z" fill="#F8FAFC" />
              <circle cx="43.4" cy="39.1" r="1.25" fill="#1E1815" />
              <circle cx="43.8" cy="38.7" r="0.35" fill="#FFFFFF" opacity="0.85" />
              <path d="M40.1 39.1 Q43.4 37.2 46.6 39.1" stroke="#2D221D" strokeWidth="0.95" strokeLinecap="round" fill="none" />

              {/* Right Eye */}
              <path d="M53.6 39.2 Q56.6 37.4 59.7 39.2 Q56.6 40.7 53.6 39.2 Z" fill="#F8FAFC" />
              <circle cx="56.6" cy="39.1" r="1.25" fill="#1E1815" />
              <circle cx="57.0" cy="38.7" r="0.35" fill="#FFFFFF" opacity="0.85" />
              <path d="M53.4 39.1 Q56.6 37.2 59.9 39.1" stroke="#2D221D" strokeWidth="0.95" strokeLinecap="round" fill="none" />
            </g>

            {/* Nose Bridge & Subtle Nostril Contour */}
            <path d="M50 37.5 L49.3 44.2" stroke="#C58B65" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M48.2 44.8 Q50 45.9 51.8 44.8" stroke="#B67B56" strokeWidth="1.05" strokeLinecap="round" fill="none" />

            {/* Composed Serious Mouth, Mustache & Trim Beard */}
            <path d="M44.2 47.6 Q50 45.8 55.8 47.6" stroke="#271F1D" strokeWidth="1.35" strokeLinecap="round" fill="none" />
            <path d="M46.2 49.4 Q50 50.6 53.8 49.4" stroke="#9B5E4B" strokeWidth="1.1" strokeLinecap="round" fill="none" />
            <path d="M47.8 52.8 Q50 54.1 52.2 52.8" stroke="#2D2421" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />

            {/* Characteristic Cheek Mole */}
            <circle cx="57.2" cy="50.6" r="0.75" fill="#3B2B25" />
          </g>
        </g>

        {/* Crisp Live Status Dot */}
        <circle cx="84.5" cy="84.5" r="4.8" fill="#10B981" stroke="#0F172A" strokeWidth="1.8" />
      </svg>
    </span>
  );
};
