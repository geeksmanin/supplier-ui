import React from 'react';

export interface SamvadLogoProps {
  size?: number;
  withText?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const SamvadLogo: React.FC<SamvadLogoProps> = ({ size = 40, withText = false, className, style }) => {
  const src = withText ? '/samwad-logo-3d-text.png' : '/samwad-icon-3d.png?v=2';
  return (
    <img
      src={src}
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).src = '/logo.png';
      }}
      alt="Samvad Logo"
      width={withText ? Math.round(size * 2.5) : size}
      height={size}
      className={className}
      style={{
        width: withText ? `${Math.round(size * 2.5)}px` : `${size}px`,
        height: `${size}px`,
        borderRadius: withText ? '8px' : `${Math.round(size * 0.22)}px`,
        display: 'inline-block',
        verticalAlign: 'middle',
        objectFit: 'cover',
        ...style
      }}
    />
  );
};
