import React from 'react';
import { useCachedMediaUrl } from '@geeksman/core-ui';

export interface CachedTicketAttachmentImageProps {
  src: string;
  alt?: string;
  onZoom?: (resolvedUrl: string) => void;
  style?: React.CSSProperties;
}

export const CachedTicketAttachmentImage: React.FC<CachedTicketAttachmentImageProps> = ({
  src,
  alt = 'Message attachment',
  onZoom,
  style,
}) => {
  const cachedSrc = useCachedMediaUrl(src);
  if (!cachedSrc) return null;

  return (
    <img
      src={cachedSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onClick={() => onZoom?.(cachedSrc)}
      style={style}
    />
  );
};
