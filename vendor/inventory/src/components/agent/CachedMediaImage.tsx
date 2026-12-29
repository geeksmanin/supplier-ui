import React from 'react';
import { useCachedMediaUrl } from '@geeksman/core-ui';

interface CachedMediaImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  mediaPath?: string | null;
}

export const CachedMediaImage: React.FC<CachedMediaImageProps> = ({
  mediaPath,
  alt = '',
  ...rest
}) => {
  const src = useCachedMediaUrl(mediaPath || undefined);
  return <img src={src} alt={alt} {...rest} />;
};

