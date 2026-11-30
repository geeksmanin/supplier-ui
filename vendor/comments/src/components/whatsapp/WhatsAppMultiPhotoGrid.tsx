import React from 'react';
import { ZoomIn } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';

export interface WhatsAppMultiPhotoGridProps {
  photos: string[];
  caption?: string;
  onPhotoClick?: (photoUrl: string, index: number) => void;
  isSelf?: boolean;
}

export const WhatsAppMultiPhotoGrid: React.FC<WhatsAppMultiPhotoGridProps> = ({
  photos,
  caption,
  onPhotoClick,
  isSelf,
}) => {
  if (!photos || photos.length === 0) return null;

  // Single photo handled by normal thumbnail or grid fallback
  const count = photos.length;

  return (
    <div style={{ marginTop: 2, marginBottom: 2 }}>
      {/* Grid container: 2 columns if 2 items, or 3 columns for 3+ items (clean native WhatsApp layout) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: count === 2 ? 'repeat(2, 1fr)' : count >= 3 ? 'repeat(3, 1fr)' : '1fr',
          gap: 3,
          maxHeight: 280,
          overflow: 'hidden',
          borderRadius: 6,
        }}
      >
        {photos.slice(0, 6).map((photoUrl, idx) => {
          const resolved = resolveMediaUrl(photoUrl);
          const isExtra = idx === 5 && count > 6;
          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                aspectRatio: '1',
                borderRadius: 4,
                overflow: 'hidden',
                cursor: 'pointer',
                backgroundColor: 'rgba(0, 0, 0, 0.05)',
              }}
              onClick={() => onPhotoClick?.(resolved, idx)}
              title={`View photo ${idx + 1} of ${count}`}
            >
              <img
                src={resolved}
                alt={`Photo ${idx + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="%23008069" stroke-width="2"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>';
                }}
              />
              {isExtra ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.65)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '14px',
                  }}
                >
                  +{count - 5}
                </div>
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    backgroundColor: 'rgba(11, 20, 26, 0.6)',
                    borderRadius: '50%',
                    width: 18,
                    height: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ZoomIn size={10} color="#ffffff" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
