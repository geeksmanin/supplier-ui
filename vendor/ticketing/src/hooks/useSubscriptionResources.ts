import { useEffect, useState } from 'react';
import { useSubscription } from '@geeksman/sales';
import {
  mapSubscriptionSummaryDetails,
  type SubscriptionSummaryDetails,
} from '../components/TicketForm/SubscriptionResourcesCard';

export function useSubscriptionResources(
  referenceType: string,
  subscriptionId: string
): SubscriptionSummaryDetails | null {
  const { getSubscriptionById } = useSubscription();
  const [details, setDetails] = useState<SubscriptionSummaryDetails | null>(null);

  useEffect(() => {
    if (referenceType !== 'subscription' || !subscriptionId) {
      setDetails(null);
      return;
    }

    let cancelled = false;
    getSubscriptionById(subscriptionId)
      .then((subRes: any) => {
        if (cancelled) return;
        const sub = subRes?.data?.data || subRes?.data || subRes;
        if (sub && sub.id) {
          setDetails(mapSubscriptionSummaryDetails(sub));
        } else {
          setDetails(null);
        }
      })
      .catch(() => {
        if (!cancelled) setDetails(null);
      });

    return () => {
      cancelled = true;
    };
  }, [referenceType, subscriptionId, getSubscriptionById]);

  return details;
}
