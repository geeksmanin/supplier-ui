import React from 'react';
import portraitUrl from './dev-assistant-portrait.jpg';

export interface DevAssistantLogoProps {
  size?: number;
  animated?: boolean;
  magnifyOnHover?: boolean;
  className?: string;
}

export const DevAssistantLogo: React.FC<DevAssistantLogoProps> = ({
  size = 58,
  animated = true,
  magnifyOnHover = true,
  className = '',
}) => {
  return (
    <span
      className={`geeksman-dev-logo-wrap ${magnifyOnHover ? 'gdev-logo-magnify' : ''} ${className}`}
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
        @keyframes gdev-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-1px); }
        }
        .gdev-anim-float {
          animation: gdev-float 4s ease-in-out infinite;
        }
        .gdev-logo-magnify {
          transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), filter 0.24s ease;
          transform-origin: center center;
          will-change: transform;
        }
        .gdev-logo-magnify:hover {
          transform: scale(1.22);
          filter: drop-shadow(0 8px 18px rgba(15, 23, 42, 0.5));
          z-index: 2;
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
          <clipPath id="gdev-circle-clip">
            <circle cx="50" cy="50" r="49" />
          </clipPath>
        </defs>

        <g clipPath="url(#gdev-circle-clip)">
          <g className={animated ? 'gdev-anim-float' : ''}>
            <image
              href={portraitUrl}
              x="0"
              y="0"
              width="100"
              height="100"
              preserveAspectRatio="xMidYMin slice"
            />
          </g>
        </g>

        <circle cx="85" cy="85" r="5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
      </svg>
    </span>
  );
};
