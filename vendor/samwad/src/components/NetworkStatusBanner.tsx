import React from 'react';
import { WifiOff, Loader2 } from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export interface NetworkStatusBannerProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * NetworkStatusBanner
 * WhatsApp-style sticky connectivity banner displaying:
 * - "Waiting for network..." when device is offline
 * - "Connecting..." when internet reconnects
 */
export const NetworkStatusBanner: React.FC<NetworkStatusBannerProps> = ({ className, style }) => {
  const { isOnline, isConnecting } = useNetworkStatus();

  if (isOnline && !isConnecting) {
    return null;
  }

  const isOffline = !isOnline;

  const bannerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '4px 12px',
    fontSize: '0.78rem',
    fontWeight: 550,
    zIndex: 9999,
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
    backgroundColor: isOffline
      ? 'var(--color-warning-surface, #fef3c7)'
      : 'var(--color-success-surface, #dcfce7)',
    color: isOffline
      ? 'var(--color-warning-text, #92400e)'
      : 'var(--color-success-text, #166534)',
    borderBottom: `1px solid ${
      isOffline
        ? 'var(--color-warning-border, #fde68a)'
        : 'var(--color-success-border, #bbf7d0)'
    }`,
    ...style,
  };

  return (
    <div role="status" aria-live="polite" className={className} style={bannerStyle}>
      {isOffline ? (
        <>
          <WifiOff size={13} style={{ flexShrink: 0 }} />
          <span>Waiting for network...</span>
        </>
      ) : (
        <>
          <Loader2 size={13} className="animate-spin" style={{ flexShrink: 0 }} />
          <span>Connecting...</span>
        </>
      )}
    </div>
  );
};
