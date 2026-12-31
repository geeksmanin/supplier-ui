import { useState, useEffect, useRef } from 'react';

export interface NetworkStatus {
  isOnline: boolean;
  isConnecting: boolean;
}

/**
 * useNetworkStatus
 * Reactive hook tracking device network connectivity and transition states.
 * Emulates WhatsApp connection lifecycle: offline -> connecting -> online.
 */
export const useNetworkStatus = (): NetworkStatus => {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
    return true;
  });

  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const reconnectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsConnecting(true);
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      // Reconnection grace period (emulates WhatsApp connecting status)
      reconnectTimerRef.current = window.setTimeout(() => {
        setIsConnecting(false);
        setIsOnline(true);
      }, 1200);
    };

    const handleOffline = () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      setIsConnecting(false);
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
    };
  }, []);

  return { isOnline, isConnecting };
};
