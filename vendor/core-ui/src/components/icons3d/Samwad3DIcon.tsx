import React from 'react';

export interface Samwad3DIconProps {
  size?: number | string;
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

export const Samwad3DIcon: React.FC<Samwad3DIconProps> = ({
  width = '100%',
  height = '100%',
  size,
  className,
  style,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const w = size ?? width;
  const h = size ?? height;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 192 192"
      width={w}
      height={h}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <defs>
        <radialGradient id={`${uid}-samwadBaseGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#1E293B" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="96" cy="176" rx="56" ry="12" fill={`url(#${uid}-samwadBaseGlow)`} />
      <image
        href="/samwad-icon-3d.png?v=2"
        xlinkHref="/samwad-icon-3d.png?v=2"
        x="4"
        y="0"
        width="184"
        height="184"
      />
    </svg>
  );
};
