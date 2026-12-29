import React from 'react';
import { Icon3DProps } from './Location3DIcon';

/**
 * Clean modern group avatar icon (3-person silhouette in WhatsApp-inspired teal/slate tones).
 */
export const Group3DIcon: React.FC<Icon3DProps> = ({
  width = '100%',
  height = '100%',
  size,
  style,
}) => {
  const w = size ?? width;
  const h = size ?? height;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', ...style }}
      aria-label="Group"
    >
      <defs>
        <linearGradient id="grpBgGrad" x1="15" y1="10" x2="105" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#008069" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="56" fill="url(#grpBgGrad)" />

      {/* Left member */}
      <circle cx="38" cy="48" r="10.5" fill="rgba(255,255,255,0.78)" />
      <path
        d="M19 84 C19 71 27.5 63 38 63 C44 63 49 65.5 52.5 69.5 C46 73 42 78.5 42 84 Z"
        fill="rgba(255,255,255,0.78)"
      />

      {/* Right member */}
      <circle cx="82" cy="48" r="10.5" fill="rgba(255,255,255,0.78)" />
      <path
        d="M101 84 C101 71 92.5 63 82 63 C76 63 71 65.5 67.5 69.5 C74 73 78 78.5 78 84 Z"
        fill="rgba(255,255,255,0.78)"
      />

      {/* Center lead member */}
      <circle cx="60" cy="43" r="13" fill="#FFFFFF" />
      <path
        d="M36 88 C36 72 46.5 62 60 62 C73.5 62 84 72 84 88 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
