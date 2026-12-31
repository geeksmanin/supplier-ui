import { useState, useEffect } from 'react';
import { SubscriptionLog } from '../../../hooks/useSubscriptionManagement';
import { SubscriptionLogsDrawerProps, SubscriptionLogsDrawerViewProps } from './SubscriptionLogsDrawer.types';

export function useSubscriptionLogsDrawer({
  isOpen,
  onClose,
  subscription,
  fetchSubscriptionLogs,
}: SubscriptionLogsDrawerProps): SubscriptionLogsDrawerViewProps {
  const [logs, setLogs] = useState<SubscriptionLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && subscription?.id) {
      setLoading(true);
      fetchSubscriptionLogs(subscription.id)
        .then((data) => setLogs(data))
        .finally(() => setLoading(false));
    }
  }, [isOpen, subscription, fetchSubscriptionLogs]);

  return { isOpen, onClose, subscription, logs, loading };
}
