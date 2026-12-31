import React from 'react';

export interface ShimmerSkeletonProps {
  rows?: number;
  height?: number;
  gap?: number;
  padding?: string | number;
}

export const ShimmerSkeleton: React.FC<ShimmerSkeletonProps> = ({
  rows = 4,
  height = 48,
  gap = 10,
  padding = '12px',
}) => (
  <div style={{ padding, display: 'flex', flexDirection: 'column', gap }}>
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={`skeleton-${idx}`}
        className="animate-pulse"
        style={{
          height,
          borderRadius: 10,
          backgroundColor: '#e2e8f0',
          opacity: 0.7,
        }}
      />
    ))}
  </div>
);
