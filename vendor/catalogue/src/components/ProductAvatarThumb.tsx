import React from 'react';
import { ImageThumbnailWithZoom } from '@geeksman/core-ui';

export interface ProductAvatarThumbProps {
  src?: string;
  name: string;
  size?: number;
  zoomSize?: number;
  testId?: string;
  onClick?: (e: React.MouseEvent) => void;
}

const getInitials = (name: string): string => {
  const clean = (name || '').trim();
  if (!clean) return 'PR';
  return clean.substring(0, 2).toUpperCase();
};

export const ProductAvatarThumb: React.FC<ProductAvatarThumbProps> = ({
  src,
  name,
  size = 38,
  zoomSize = 190,
  testId,
  onClick,
}) => {
  const initials = getInitials(name);

  return (
    <div
      data-testid={testId}
      style={{
        display: 'inline-flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ImageThumbnailWithZoom
        src={src || ''}
        alt={name}
        size={size}
        zoomSize={zoomSize}
        rounded="50%"
        onClick={onClick}
        fallbackIcon={
          <span
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              fontSize: `${Math.max(11, Math.round(size * 0.34))}px`,
              fontWeight: 700,
              letterSpacing: '0.02em',
            }}
          >
            {initials}
          </span>
        }
      />
    </div>
  );
};
