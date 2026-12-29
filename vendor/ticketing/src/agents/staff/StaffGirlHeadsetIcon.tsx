import React from 'react';

interface StaffGirlHeadsetIconProps {
  size?: number;
}

/**
 * Compact girl-with-headset icon for staff assignment badges.
 */
export const StaffGirlHeadsetIcon: React.FC<StaffGirlHeadsetIconProps> = ({ size = 13 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    data-testid="staff-girl-headset-icon"
    style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
    aria-hidden="true"
  >
    {/* Shoulders */}
    <path d="M5 21 C5 17 8 15 12 15 C16 15 19 17 19 21 Z" fill="#3B82F6" />
    {/* Bob hair */}
    <path d="M6 12 C6 7 8.5 4 12 4 C15.5 4 18 7 18 12 L18 15 L6 15 Z" fill="#F2541B" />
    {/* Face */}
    <circle cx="12" cy="11" r="4" fill="#F2AC3B" />
    {/* Bangs */}
    <path d="M8 10 C9.5 8 14.5 8 16 10 C15 7.5 9 7.5 8 10 Z" fill="#F2541B" />
    {/* Headset band */}
    <path d="M5.5 11.5 C5.5 6.5 8.2 3.5 12 3.5 C15.8 3.5 18.5 6.5 18.5 11.5" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
    {/* Earcups */}
    <rect x="4" y="9.5" width="2.4" height="4.5" rx="1.2" fill="#1E293B" />
    <rect x="17.6" y="9.5" width="2.4" height="4.5" rx="1.2" fill="#1E293B" />
    {/* Mic */}
    <path d="M18.2 13.5 C17.5 15.5 15.5 15.8 13.5 15.3" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);
