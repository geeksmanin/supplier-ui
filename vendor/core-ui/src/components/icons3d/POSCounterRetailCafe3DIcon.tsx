import React from 'react';
import { Icon3DProps } from './Location3DIcon';

export const CounterRetail3DIcon: React.FC<Icon3DProps> = ({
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
        <linearGradient id="cntRetAlum" x1="20" y1="20" x2="110" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        <linearGradient id="cntRetScreen" x1="30" y1="18" x2="105" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        <linearGradient id="cntRetGlow" x1="35" y1="25" x2="100" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        <radialGradient id="cntRetBase" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity="0.35" />
          <stop offset="70%" stopColor="#0369A1" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <filter id="cntRetShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#334155" floodOpacity="0.3" />
        </filter>
      </defs>

      <ellipse cx="70" cy="138" rx="46" ry="9" fill="url(#cntRetBase)" />

      {/* Retail Wooden Counter Top Plank */}
      <rect x="18" y="112" width="104" height="18" rx="5" fill="#334155" filter="url(#cntRetShadow)" />
      <rect x="22" y="117" width="96" height="2" rx="1" fill="#64748B" />

      {/* Minimalist Aluminum Tablet Stand Foot & Neck */}
      <ellipse cx="64" cy="116" rx="20" ry="6" fill="#94A3B8" />
      <path d="M60 84 L68 84 L67 114 L61 114 Z" fill="url(#cntRetAlum)" />

      {/* Sleek Landscape Tablet Screen tilted back */}
      <g filter="url(#cntRetShadow)">
        <rect x="26" y="24" width="76" height="58" rx="7" fill="url(#cntRetAlum)" stroke="#E2E8F0" strokeWidth="1.2" />
        <rect x="30" y="28" width="68" height="50" rx="4" fill="url(#cntRetScreen)" />

        {/* Modern Flat POS UI on Tablet */}
        <rect x="34" y="33" width="28" height="5" rx="2.5" fill="url(#cntRetGlow)" />
        <rect x="34" y="41" width="34" height="2.5" rx="1.2" fill="#94A3B8" opacity="0.6" />
        <rect x="34" y="46" width="26" height="2.5" rx="1.2" fill="#94A3B8" opacity="0.4" />

        {/* Product Grid Tiles on Screen */}
        <rect x="34" y="53" width="10" height="9" rx="2" fill="#1E293B" />
        <rect x="46" y="53" width="10" height="9" rx="2" fill="#1E293B" />
        <rect x="58" y="53" width="10" height="9" rx="2" fill="#1E293B" />

        {/* Right Panel Cart Summary */}
        <rect x="72" y="33" width="22" height="40" rx="3" fill="#1E293B" stroke="#334155" strokeWidth="0.8" />
        <text x="83" y="40" fill="#94A3B8" fontSize="4.5" textAnchor="middle">TOTAL</text>
        <text x="83" y="50" fill="#38BDF8" fontSize="6.5" fontWeight="bold" textAnchor="middle">₹3,290</text>
        <rect x="75" y="60" width="16" height="8" rx="2" fill="#10B981" />
        <text x="83" y="66" fill="#FFFFFF" fontSize="4.5" fontWeight="bold" textAnchor="middle">CHARGE</text>
      </g>

      {/* Wireless Contactless Payment Puck (Card Reader) on Counter */}
      <g filter="url(#cntRetShadow)">
        <rect x="98" y="98" width="26" height="22" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        <rect x="103" y="103" width="16" height="5" rx="1" fill="#0F172A" />
        <circle cx="106" cy="113" r="1.5" fill="#10B981" />
        <circle cx="111" cy="113" r="1.5" fill="#10B981" />
        <circle cx="116" cy="113" r="1.5" fill="#10B981" />
      </g>
    </svg>
  );
};

/**
 * 6. Cafe & Food Order Counter (Warm Rose/Mocha with Steam Cup, Call Bell & Token Screen)
 */
export const CounterCafe3DIcon: React.FC<Icon3DProps> = ({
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
        <linearGradient id="cntCafeBody" x1="20" y1="35" x2="115" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="45%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#4C0519" />
        </linearGradient>

        <linearGradient id="cntCafeBell" x1="15" y1="80" x2="45" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <linearGradient id="cntCafeCup" x1="90" y1="80" x2="125" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        <radialGradient id="cntCafeBase" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E11D48" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#881337" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <filter id="cntCafeShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#4C0519" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="70" cy="138" rx="46" ry="10" fill="url(#cntCafeBase)" />

      {/* Coffee Bar Counter Base */}
      <rect x="20" y="105" width="100" height="25" rx="6" fill="#292524" filter="url(#cntCafeShadow)" />
      <rect x="24" y="112" width="92" height="3" rx="1.5" fill="#57534E" />

      {/* POS Order Register Console */}
      <path
        d="M32 105 L40 50 C41 46 44 44 48 44 L92 44 C96 44 99 46 100 50 L108 105 Z"
        fill="url(#cntCafeBody)"
      />

      {/* Order Display Screen */}
      <rect x="42" y="26" width="56" height="36" rx="6" fill="#1C1917" stroke="#FDA4AF" strokeWidth="1.2" />
      <rect x="46" y="30" width="48" height="28" rx="3" fill="#0C0A09" />
      <rect x="50" y="34" width="22" height="4" rx="2" fill="#F43F5E" />
      <text x="61" y="37.5" fill="#FFE4E6" fontSize="4.5" fontWeight="bold" textAnchor="middle">ORDER #42</text>
      <text x="89" y="44" fill="#34D399" fontSize="6.5" fontWeight="bold" textAnchor="end">₹680</text>
      <rect x="50" y="48" width="40" height="2.5" rx="1" fill="#78716C" />

      {/* Quick Dish Category Keys */}
      <rect x="46" y="70" width="12" height="8" rx="2" fill="#BE123C" />
      <rect x="62" y="70" width="12" height="8" rx="2" fill="#BE123C" />
      <rect x="78" y="70" width="16" height="8" rx="2" fill="#10B981" />
      <rect x="46" y="82" width="12" height="8" rx="2" fill="#BE123C" />
      <rect x="62" y="82" width="12" height="8" rx="2" fill="#BE123C" />
      <rect x="78" y="82" width="16" height="8" rx="2" fill="#F59E0B" />

      {/* 3D Brass Service Call Bell (Left Counter) */}
      <g filter="url(#cntCafeShadow)">
        <ellipse cx="28" cy="112" rx="9" ry="3" fill="#78350F" />
        <path d="M20 111 C20 102 36 102 36 111 Z" fill="url(#cntCafeBell)" stroke="#F59E0B" strokeWidth="0.8" />
        <rect x="27" y="98" width="2" height="4" fill="#D97706" />
        <circle cx="28" cy="98" r="2.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.6" />
      </g>

      {/* 3D Steaming Coffee Mug (Right Counter) */}
      <g filter="url(#cntCafeShadow)">
        <ellipse cx="112" cy="113" rx="10" ry="3.5" fill="#0C0A09" opacity="0.3" />
        <rect x="104" y="96" width="16" height="15" rx="3" fill="url(#cntCafeCup)" stroke="#CBD5E1" strokeWidth="0.8" />
        {/* Mug handle */}
        <path d="M120 99 C124 99 124 107 120 107" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Coffee Heart Aroma */}
        <path d="M109 92 C109 88 111 86 112 84" stroke="#F43F5E" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M115 92 C115 88 113 86 112 84" stroke="#F43F5E" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
};

/**
 * Universal Smart Counter 3D Icon Component
 * Seamlessly selects between the 6 stylized 3D counter logos based on variant or deterministic counter code hash.
 */
