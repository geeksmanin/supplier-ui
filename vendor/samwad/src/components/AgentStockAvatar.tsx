import React from 'react';

export interface AgentStockAvatarProps {
  size?: number;
  style?: React.CSSProperties;
}

/**
 * Custom flat-vector Agent Stock avatar inspired by warehouse stock illustrations
 * (worker in red cap & overalls holding a clipboard beside stacked cardboard boxes on a pallet).
 */
export const AgentStockAvatar: React.FC<AgentStockAvatarProps> = ({
  size = 36,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', flexShrink: 0, ...style }}
      aria-label="Agent Stock"
    >
      {/* Background circle */}
      <circle cx="60" cy="60" r="56" fill="#EEF2F6" />

      {/* Pallet base */}
      <rect x="44" y="92" width="60" height="6" rx="2" fill="#4A2E20" />
      <rect x="48" y="98" width="8" height="4" fill="#2D1B12" />
      <rect x="70" y="98" width="8" height="4" fill="#2D1B12" />
      <rect x="92" y="98" width="8" height="4" fill="#2D1B12" />

      {/* Stacked cardboard boxes */}
      <rect x="52" y="64" width="24" height="28" rx="2" fill="#E39B4B" stroke="#B77328" strokeWidth="1.5" />
      <rect x="76" y="64" width="24" height="28" rx="2" fill="#D4883A" stroke="#B77328" strokeWidth="1.5" />
      <rect x="52" y="36" width="24" height="28" rx="2" fill="#EEAB5D" stroke="#B77328" strokeWidth="1.5" />
      <rect x="76" y="36" width="24" height="28" rx="2" fill="#E39B4B" stroke="#B77328" strokeWidth="1.5" />

      {/* Box tape strips */}
      <rect x="61" y="36" width="6" height="8" fill="#F8FAFC" />
      <rect x="85" y="36" width="6" height="8" fill="#F8FAFC" />
      <rect x="61" y="64" width="6" height="8" fill="#F8FAFC" />
      <rect x="85" y="64" width="6" height="8" fill="#F8FAFC" />

      {/* Worker legs */}
      <rect x="27" y="76" width="8" height="22" rx="3" fill="#B91C1C" />
      <rect x="37" y="76" width="8" height="22" rx="3" fill="#991B1B" />
      <ellipse cx="30" cy="99" rx="5.5" ry="3" fill="#1E293B" />
      <ellipse cx="42" cy="99" rx="5.5" ry="3" fill="#0F172A" />

      {/* Worker torso / orange shirt + red overalls */}
      <rect x="25" y="48" width="22" height="30" rx="6" fill="#F97316" />
      <rect x="26" y="57" width="20" height="21" rx="3" fill="#DC2626" />
      <rect x="28" y="48" width="4" height="12" fill="#DC2626" />
      <rect x="40" y="48" width="4" height="12" fill="#DC2626" />

      {/* Worker head & hair */}
      <circle cx="36" cy="34" r="11" fill="#FBD0A0" />
      <path d="M25 33 C25 24 45 24 45 31 L25 33 Z" fill="#1E293B" />

      {/* Red Cap */}
      <path d="M25 30 C25 21 47 21 47 30 Z" fill="#EF4444" />
      <path d="M35 28 H52 C53 28 53 31 50 31 H35 Z" fill="#DC2626" />

      {/* Eyes & smile */}
      <circle cx="39" cy="34" r="1.5" fill="#1E293B" />
      <path d="M36 39 Q39 41 42 38.5" stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" fill="none" />

      {/* Arm & Clipboard */}
      <path d="M30 56 L45 64" stroke="#FBD0A0" strokeWidth="5" strokeLinecap="round" />
      <polygon points="43,58 58,52 63,65 48,71" fill="#EA580C" />
      <polygon points="45,59 56,55 60,64 49,68" fill="#FFFFFF" />
    </svg>
  );
};
