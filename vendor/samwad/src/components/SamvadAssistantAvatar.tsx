import React from 'react';

export interface SamvadAssistantAvatarProps {
  size?: number;
  withHeadphones?: boolean;
  style?: React.CSSProperties;
}

/**
 * Custom flat-vector Samvad Assistant avatar (orange-red bob hair, glasses,
 * golden skin, white collared shirt, dark tie, and slate blazer).
 * Pass `withHeadphones` for the Customer Care variant.
 */
export const SamvadAssistantAvatar: React.FC<SamvadAssistantAvatarProps> = ({
  size = 36,
  withHeadphones = false,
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
      aria-label={withHeadphones ? 'Customer Care' : 'Samvad Assistant'}
      data-testid={withHeadphones ? 'customer-care-headset-avatar' : 'samwad-assistant-avatar'}
    >
      {/* Back inner hair shadow */}
      <path d="M26 56 L36 86 L46 80 L40 54 Z" fill="#A6340C" />
      <path d="M94 56 L84 86 L74 80 L80 54 Z" fill="#A6340C" />

      {/* Neck & neck shadow */}
      <rect x="49" y="72" width="22" height="16" fill="#E89217" />

      {/* Shoulders / Slate Blazer */}
      <path
        d="M17 112 C17 90 34 79 49 79 L71 79 C86 79 103 90 103 112 Z"
        fill="#4B5B64"
      />

      {/* White Collared Shirt V */}
      <polygon points="46,79 74,79 60,108" fill="#FFFFFF" />

      {/* Dark Tie */}
      <polygon points="60,80 65,85 60,90 55,85" fill="#212D35" />
      <polygon points="57,89 63,89 64,101 60,109 56,101" fill="#212D35" />

      {/* Face */}
      <path
        d="M36 44 C36 28 84 28 84 44 L84 56 C84 71 73 80 60 80 C47 80 36 71 36 56 Z"
        fill="#F2AC3B"
      />

      {/* Orange-red Bob Hair */}
      <path
        d="M65 10 C40 10 21 30 21 56 L21 71 L35 84 L38 56 C38 45 50 37 64 31 C71 28 77 35 81 46 L82 84 L99 71 L99 54 C99 29 84 14 69 14 L65 10 Z"
        fill="#F2541B"
      />

      {/* Glasses */}
      <rect x="38" y="45" width="44" height="4" rx="1" fill="#212D35" />
      <path
        d="M40 48 H57 V53 C57 58 53 62 48.5 62 C44 62 40 58 40 53 Z"
        stroke="#212D35"
        strokeWidth="3.8"
        fill="none"
      />
      <path
        d="M63 48 H80 V53 C80 58 76 62 71.5 62 C67 62 63 58 63 53 Z"
        stroke="#212D35"
        strokeWidth="3.8"
        fill="none"
      />

      {/* Eyes */}
      <circle cx="48.5" cy="54" r="2.8" fill="#7A4212" />
      <circle cx="71.5" cy="54" r="2.8" fill="#7A4212" />

      {/* Customer Care Headset Overlay */}
      {withHeadphones && (
        <g>
          {/* Headband over hair */}
          <path
            d="M19 54 C19 23 38 7 60 7 C82 7 101 23 101 54"
            stroke="#1E293B"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M20 53 C20 24 38 8 60 8 C82 8 100 24 100 53"
            stroke="#0EA5E9"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left earcup */}
          <rect x="13" y="44" width="12" height="24" rx="6" fill="#1E293B" />
          <rect x="16" y="48" width="5" height="16" rx="2.5" fill="#0EA5E9" />
          {/* Right earcup */}
          <rect x="95" y="44" width="12" height="24" rx="6" fill="#1E293B" />
          <rect x="99" y="48" width="5" height="16" rx="2.5" fill="#0EA5E9" />
          {/* Mic boom */}
          <path
            d="M99 64 C96 76 82 77 69 73"
            stroke="#1E293B"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="67" cy="72.5" r="3.8" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
};
