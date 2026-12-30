import React, { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';
import { checkPlayStoreUpdate, triggerPlayStoreUpdate } from './appInstallSource';

export interface PlayStoreUpdateBannerProps {
  appName?: string;
  bottomOffset?: number;
}

export const PlayStoreUpdateBanner: React.FC<PlayStoreUpdateBannerProps> = ({
  appName = 'App',
  bottomOffset = 72,
}) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const status = await checkPlayStoreUpdate();
      if (active && status.updateAvailable) {
        setUpdateAvailable(true);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, []);

  if (!updateAvailable || dismissed) return null;

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await triggerPlayStoreUpdate();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      id="play-store-update-banner"
      data-testid="play-store-update-banner"
      role="alert"
      style={{
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: `${bottomOffset}px`,
        width: 'calc(100% - 28px)',
        maxWidth: '440px',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.96) 100%)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        color: 'var(--color-text-inverse, #f8fafc)',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 16px 40px rgba(2, 6, 23, 0.42), 0 2px 8px rgba(0, 0, 0, 0.2)',
        zIndex: 99999,
      }}
    >
      <div
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '11px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.14))',
          border: '1px solid rgba(16, 185, 129, 0.38)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#34d399',
          flexShrink: 0,
        }}
      >
        <Sparkles size={18} />
      </div>

      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: '13.5px',
            fontWeight: 650,
            letterSpacing: '-0.01em',
            color: '#f8fafc',
            lineHeight: 1.25,
          }}
        >
          {appName} Update Ready
        </div>
        <div
          style={{
            fontSize: '12px',
            color: 'rgba(226, 232, 240, 0.78)',
            marginTop: '2px',
            lineHeight: 1.35,
          }}
        >
          New improvements &amp; fixes on Google Play
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        <button
          type="button"
          disabled={updating}
          onClick={() => {
            void handleUpdate();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 13px',
            borderRadius: '10px',
            border: 'none',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: updating ? 'wait' : 'pointer',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.32)',
            opacity: updating ? 0.8 : 1,
          }}
        >
          <RefreshCw size={13} />
          <span>{updating ? 'Updating…' : 'Update'}</span>
        </button>
        <button
          type="button"
          aria-label="Dismiss Play Store update"
          onClick={() => setDismissed(true)}
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: 'rgba(226, 232, 240, 0.8)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
