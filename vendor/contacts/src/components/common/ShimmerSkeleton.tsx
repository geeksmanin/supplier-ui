import React from 'react';

export interface ShimmerBarProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  style?: React.CSSProperties;
}

export const ShimmerBar: React.FC<ShimmerBarProps> = ({
  width = '100%',
  height = 14,
  borderRadius = 6,
  style,
}) => (
  <div
    aria-busy="true"
    style={{
      width,
      height,
      borderRadius,
      background: 'linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%)',
      backgroundSize: '200% 100%',
      ...style,
    }}
  />
);

export const ShimmerCardList: React.FC<{ count?: number; height?: number }> = ({
  count = 3,
  height = 56,
}) => (
  <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '0.75rem' }}>
    {Array.from({ length: count }).map((_, idx) => (
      <ShimmerBar key={idx} height={height} borderRadius={10} />
    ))}
  </div>
);
