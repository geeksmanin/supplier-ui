import React from 'react';

export interface WhatsAppIconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Official WhatsApp brand icon (green speech bubble with white phone handset).
 */
export const WhatsAppIcon: React.FC<WhatsAppIconProps> = ({ size = 16, className, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ flexShrink: 0, display: 'inline-block', ...style }}
    aria-hidden="true"
  >
    <path
      d="M16 3C8.82 3 3 8.82 3 16C3 18.46 3.69 20.76 4.88 22.72L3.05 29L9.5 27.21C11.4 28.29 13.62 28.91 16 28.91C23.18 28.91 29 23.09 29 15.91C29 8.82 23.18 3 16 3Z"
      fill="#25D366"
    />
    <path
      d="M22.34 19.35C22.01 19.18 20.38 18.38 20.08 18.27C19.77 18.16 19.55 18.1 19.33 18.44C19.11 18.77 18.47 19.52 18.27 19.74C18.08 19.96 17.88 19.99 17.55 19.83C17.22 19.66 16.15 19.31 14.89 18.19C13.91 17.31 13.24 16.23 13.05 15.9C12.86 15.57 13.03 15.39 13.19 15.22C13.34 15.07 13.52 14.83 13.69 14.64C13.86 14.45 13.91 14.31 14.02 14.09C14.13 13.87 14.08 13.67 13.99 13.51C13.91 13.34 13.25 11.71 12.97 11.05C12.7 10.4 12.43 10.49 12.23 10.48C12.04 10.47 11.82 10.47 11.6 10.47C11.38 10.47 11.02 10.55 10.72 10.88C10.41 11.21 9.56 12.01 9.56 13.64C9.56 15.27 10.75 16.84 10.91 17.06C11.08 17.28 13.24 20.62 16.56 22.05C17.35 22.39 17.97 22.6 18.45 22.75C19.24 23 19.96 22.97 20.53 22.88C21.17 22.78 22.49 22.08 22.77 21.31C23.04 20.54 23.04 19.88 22.96 19.74C22.88 19.6 22.66 19.52 22.34 19.35Z"
      fill="#FFFFFF"
    />
  </svg>
);
