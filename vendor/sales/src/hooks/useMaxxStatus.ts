import { useState, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';

export const useMaxxStatus = () => {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const checkMaxx = async () => {
      try {
        const res = await apiClient.get('/integrations/sync/maxxerp/status');
        if (isMounted && res.data?.data?.enabled !== undefined) {
          setIsMaxxEnabled(Boolean(res.data.data.enabled));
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
