import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { resolveMediaUrl } from '../../utils/media';

interface FastVoucherSearchResultThumbProps {
  item: any;
  alt: string;
}

export const FastVoucherSearchResultThumb: React.FC<FastVoucherSearchResultThumbProps> = ({ item, alt }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const rawImg =
    item?.image_url ||
    item?.primary_image_url ||
    (Array.isArray(item?.image_paths) && item.image_paths[0]) ||
    (Array.isArray(item?.media_paths) && item.media_paths[0]) ||
    item?.product?.image_url ||
    (Array.isArray(item?.product?.image_paths) && item.product.image_paths[0]) ||
    (Array.isArray(item?.product?.media_paths) && item.product.media_paths[0]) ||
    '';
  const resolved = rawImg ? resolveMediaUrl(String(rawImg)) : '';

  return (
    <div
      style={{
        width: '32px',
        height: '32px',
        borderRadius: '6px',
        backgroundColor: '#f1f5f9',
        border: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {resolved && failedSrc !== resolved ? (
        <img
          src={resolved}
          alt={alt}
          onError={() => setFailedSrc(resolved)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <Package size={15} color="#94a3b8" />
      )}
    </div>
  );
};
