import { useState, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface SoftwarePlan {
  id: string;
  name: string;
  ratePerSeat: number;
  productId: string;
  variantId: string;
}

/**
 * Fetches available software subscription plans from the catalogue API.
 * Falls back to a single generic plan with ratePerSeat=0 when the API is
 * unavailable — backend enforces the real price on creation regardless.
 */
export function useSubscriptionPlans(): { plans: SoftwarePlan[]; loadingPlans: boolean } {
  const [plans, setPlans] = useState<SoftwarePlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    apiClient
      .get<{ data: SoftwarePlan[] }>('/catalogue/subscription-plans')
      .then((res) => {
        const fetched = res.data?.data;
        if (Array.isArray(fetched) && fetched.length > 0) {
          setPlans(fetched);
        }
      })
      .catch(() => {
        // Catalogue API not yet available — use safe read-only display fallback.
        // Prices are intentionally 0 so the backend enforces the real price on creation.
        setPlans([
          {
            id: 'prod-software-license',
            name: 'ERP Software License (Standard)',
            ratePerSeat: 0,
            productId: 'prod-software-license',
            variantId: 'var-standard-edition',
          },
        ]);
      })
      .finally(() => setLoadingPlans(false));
  }, []);

  return { plans, loadingPlans };
}

