import { useState, useEffect } from 'react';
import { UIRegistry } from '@geeksman/core-ui';

export const useMaxxStatus = () => {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const checkMaxx = async () => {
      try {
        const fetchStatus = UIRegistry.getPartyDataBridge().fetchMaxxSyncStatus;
        if (fetchStatus) {
          const data = await fetchStatus();
          if (isMounted && data?.enabled !== undefined) {
            setIsMaxxEnabled(Boolean(data.enabled));
          }
        }
      } catch {
        if (isMounted) setIsMaxxEnabled(false);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    checkMaxx();
    return () => {
      isMounted = false;
    };
  }, []);

  return { isMaxxEnabled, loading };
};
