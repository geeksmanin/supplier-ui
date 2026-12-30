import React, { useEffect, useRef, useState } from 'react';
import { getAppConfig } from '../config';
import { DevServerModal } from './DevServerModal';

export interface GlobalDevModeGestureProps {
  appName?: string;
  defaultProductionUrl?: string;
  defaultStagingUrl?: string;
}

/**
 * Global gesture & shortcut listener that opens DevServerModal from any screen:
 * - Mobile: 3-finger tap, 2-finger hold (1.5s), or 5 quick taps in top-left corner
 * - Desktop: Ctrl+Shift+D or Cmd+Shift+D
 */
export const GlobalDevModeGesture: React.FC<GlobalDevModeGestureProps> = ({
  appName,
  defaultProductionUrl,
  defaultStagingUrl,
}) => {
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const lastTriggerRef = useRef(0);
  const twoFingerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cornerTapCountRef = useRef(0);
  const cornerTapResetRef = useRef(0);
  const cfg = getAppConfig();

  useEffect(() => {
    const openModal = () => {
      const now = Date.now();
      if (now - lastTriggerRef.current > 600) {
        lastTriggerRef.current = now;
        setIsDevModalOpen(true);
      }
    };

    const clearTwoFingerTimer = () => {
      if (twoFingerTimerRef.current) {
        clearTimeout(twoFingerTimerRef.current);
        twoFingerTimerRef.current = null;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const count = e.touches?.length || 0;
      if (count >= 3) {
        clearTwoFingerTimer();
        openModal();
        return;
      }

      if (count === 2) {
        clearTwoFingerTimer();
        twoFingerTimerRef.current = setTimeout(() => {
          openModal();
        }, 1500);
        return;
      }

      if (count === 1 && e.touches[0]) {
        const { clientX, clientY } = e.touches[0];
        if (clientX <= 72 && clientY <= 72) {
          const now = Date.now();
          if (now - cornerTapResetRef.current > 2000) {
            cornerTapCountRef.current = 1;
          } else {
            cornerTapCountRef.current += 1;
          }
          cornerTapResetRef.current = now;
          if (cornerTapCountRef.current >= 5) {
            cornerTapCountRef.current = 0;
            openModal();
          }
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if ((e.touches?.length || 0) < 2) {
        clearTwoFingerTimer();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        setIsDevModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTwoFingerTimer();
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <DevServerModal
      isOpen={isDevModalOpen}
      onClose={() => setIsDevModalOpen(false)}
      appName={appName || cfg?.appName || 'App'}
      defaultProductionUrl={defaultProductionUrl || cfg?.otaBaseUrl || ''}
      defaultStagingUrl={defaultStagingUrl || cfg?.stagingOtaBaseUrl || ''}
    />
  );
};
