import React from 'react';

export interface SubscriptionsManagerAvatarProps {
  size?: number;
  style?: React.CSSProperties;
}

/**
 * Custom flat-vector Subscriptions Manager avatar (distinct female assistant
 * with dark wavy hair, teal blazer, white collar blouse, and gold license badge).
 */
export const SubscriptionsManagerAvatar: React.FC<SubscriptionsManagerAvatarProps> = ({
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
      aria-label="Subscriptions Manager"
      data-testid="subscriptions-manager-avatar"
    >
      {/* Back long wavy dark espresso hair */}
      <path
        d="M24 54 C20 74 24 94 34 102 L86 102 C96 94 100 74 96 54 C94 26 78 12 60 12 C42 12 26 26 24 54 Z"
        fill="#2C1A1D"
      />

      {/* Neck & subtle shadow */}
      <rect x="49" y="72" width="22" height="16" fill="#D98A4E" />
      <path d="M49 74 Q60 80 71 74 L71 80 Q60 84 49 80 Z" fill="#C4753B" />

      {/* Shoulders / Teal-Emerald Blazer */}
      <path
        d="M17 112 C17 90 34 79 49 79 L71 79 C86 79 103 90 103 112 Z"
        fill="#0F766E"
      />

      {/* Blazer Lapels */}
      <polygon points="44,79 53,79 58,108 42,100" fill="#115E59" />
      <polygon points="76,79 67,79 62,108 78,100" fill="#115E59" />

      {/* Crisp White Blouse V-Neck */}
      <polygon points="48,79 72,79 60,106" fill="#FFFFFF" />

      {/* Gold Subscription Star Pin on Lapel */}
      <circle cx="77" cy="95" r="5" fill="#F59E0B" />
      <circle cx="77" cy="95" r="2.2" fill="#FEF3C7" />

      {/* Face */}
      <path
        d="M37 44 C37 29 83 29 83 44 L83 56 C83 70 72 79 60 79 C48 79 37 70 37 56 Z"
        fill="#F4B17A"
      />

      {/* Soft Blush */}
      <ellipse cx="45" cy="60" rx="4.5" ry="2.5" fill="#E8846B" opacity="0.45" />
      <ellipse cx="75" cy="60" rx="4.5" ry="2.5" fill="#E8846B" opacity="0.45" />

      {/* Side-parted Front Hair & Bangs */}
      <path
        d="M60 11 C40 11 26 26 26 49 C26 57 29 64 34 68 C34 52 38 41 49 35 C58 30 70 31 78 39 C83 44 85 54 85 68 C91 63 94 56 94 48 C94 25 80 11 60 11 Z"
        fill="#4A2B30"
      />

      {/* Eyebrows */}
      <path d="M43 46 Q49 43 54 46" stroke="#2C1A1D" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M66 46 Q71 43 77 46" stroke="#2C1A1D" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Expressive Eyes */}
      <circle cx="49" cy="53" r="3" fill="#1E293B" />
      <circle cx="71" cy="53" r="3" fill="#1E293B" />
      <circle cx="50" cy="52" r="1" fill="#FFFFFF" />
      <circle cx="72" cy="52" r="1" fill="#FFFFFF" />

      {/* Confident Smile */}
      <path
        d="M53 65 Q60 70 67 65"
        stroke="#9A3412"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};
