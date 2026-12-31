import React from 'react';
import { tasksLogoUrl } from '@geeksman/core-ui';

export interface AgentTaskAvatarProps {
  size?: number;
  style?: React.CSSProperties;
}

/**
 * Custom flat-vector Task Agent personal assistant avatar
 * (teal blazer, white shirt, headset, and checklist clipboard badge).
 */
export const AgentTaskAvatar: React.FC<AgentTaskAvatarProps> = ({
  size = 36,
  style,
}) => {
  return (
    <img
      src={tasksLogoUrl}
      alt="Tasks"
      width={size}
      height={size}
      style={{
        display: 'block',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '22%',
        objectFit: 'cover',
        ...style,
      }}
    />
  );
};
