import React from 'react';
import { X } from 'lucide-react';
import { resolveMediaUrl, useCachedMediaUrl } from '@geeksman/core-ui';

export interface WhatsAppReplyBannerProps {
  senderName: string;
  snippet: string;
  onCancel: () => void;
  accentColor?: string;
  mediaUrl?: string;
  mediaType?: string;
}

export const WhatsAppReplyBanner: React.FC<WhatsAppReplyBannerProps> = ({
  senderName,
  snippet,
  onCancel,
  accentColor = '#008069',
  mediaUrl,
  mediaType,
}) => {
  const isPhoto = !!mediaUrl && (
    mediaType?.startsWith('image') ||
    !mediaType ||
    /\.(jpg|jpeg|png|webp|gif|svg)/i.test(mediaUrl) ||
    mediaUrl.includes('/media/file/') ||
    mediaUrl.startsWith('data:image/')
  );
  const cachedPhotoUrl = useCachedMediaUrl(isPhoto ? mediaUrl : '');

  return (
    <div style={styles.container}>
      <div style={{ ...styles.content, borderLeftColor: accentColor }}>
        <div style={styles.textContainer}>
          <div style={{ ...styles.sender, color: accentColor }}>{senderName}</div>
          <div style={styles.snippet}>
            {isPhoto && !snippet ? '📷 Photo' : snippet}
          </div>
        </div>
        {isPhoto && (
          <img
            src={cachedPhotoUrl || resolveMediaUrl(mediaUrl!)}
            alt="Reply preview"
            style={styles.mediaThumbnail}
            loading="lazy"
          />
        )}
        <button style={styles.closeBtn} onClick={onCancel} type="button" aria-label="Cancel reply">
          <X size={18} color="#667781" />
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#F0F2F5',
    padding: '6px 12px 6px 12px',
    borderTop: '1px solid #E9EDEF',
    display: 'flex',
    alignItems: 'center'
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: '8px',
    borderLeftWidth: '4px',
    borderLeftStyle: 'solid',
    padding: '6px 10px',
    boxShadow: '0 1px 2px rgba(11, 20, 26, 0.06)'
  },
  textContainer: {
    flex: 1,
    overflow: 'hidden',
    paddingRight: '8px'
  },
  sender: {
    fontSize: '0.78rem',
    fontWeight: 700,
    marginBottom: '2px'
  },
  snippet: {
    fontSize: '0.8rem',
    color: '#667781',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%'
  },
  mediaThumbnail: {
    width: '48px',
    height: '48px',
    objectFit: 'cover',
    borderRadius: '6px',
    flexShrink: 0,
    marginRight: '4px'
  }
};
