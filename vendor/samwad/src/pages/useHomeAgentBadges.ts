import { useState, useEffect, useRef, useMemo } from 'react';
import { NavigateFunction } from 'react-router-dom';
import { SamwadAgent } from '../agents/types';

export interface UseHomeAgentBadgesProps {
  agents: SamwadAgent[];
  tenantCode: string;
  userEmail: string;
  currentUserId: string;
  currentUserName: string;
  navigate: NavigateFunction;
}

export function useHomeAgentBadges({
  agents,
  tenantCode,
  userEmail,
  currentUserId,
  currentUserName,
  navigate,
}: UseHomeAgentBadgesProps) {
  const [agentBadges, setAgentBadges] = useState<Record<string, { unreadCount?: number; openCount?: number; badgeLabel?: string }>>({});

  const agentsListKey = useMemo(() => agents.map((a) => a.id).join(','), [agents]);
  const agentsRef = useRef(agents);
  agentsRef.current = agents;
  const isFetchingBadgesRef = useRef(false);
  const lastBadgesFetchTimeRef = useRef(0);

  useEffect(() => {
    let isCancelled = false;
    const fetchAgentBadges = async () => {
      if (!tenantCode) {
        return;
      }
      const now = Date.now();
      if (isFetchingBadgesRef.current || now - lastBadgesFetchTimeRef.current < 60000) {
        return;
      }
      isFetchingBadgesRef.current = true;
      lastBadgesFetchTimeRef.current = now;

      try {
        const results: Record<string, { unreadCount?: number; openCount?: number; badgeLabel?: string }> = {};
        await Promise.all(
          (agentsRef.current || []).map(async (ag) => {
            if (ag.getBadges) {
              try {
                const b = await ag.getBadges({
                  agentId: ag.id,
                  tenantCode,
                  userEmail,
                  currentUserId,
                  userName: currentUserName || '',
                  navigate,
                  showToast: () => {},
                });
                if (b) results[ag.id] = b;
              } catch (err) {
                console.warn(`[Agent ${ag.id}] getBadges error:`, err);
              }
            } else if (ag.badgeMetrics) {
              results[ag.id] = ag.badgeMetrics;
            }
          })
        );
        if (!isCancelled) {
          setAgentBadges((prev) => {
            const keys = Object.keys(results);
            const prevKeys = Object.keys(prev);
            if (keys.length !== prevKeys.length) return results;
            const hasChanged = keys.some(
              (k) =>
                prev[k]?.unreadCount !== results[k]?.unreadCount ||
                prev[k]?.openCount !== results[k]?.openCount ||
                prev[k]?.badgeLabel !== results[k]?.badgeLabel
            );
            return hasChanged ? results : prev;
          });
        }
      } finally {
        isFetchingBadgesRef.current = false;
      }
    };

    fetchAgentBadges();
    const interval = setInterval(fetchAgentBadges, 300000); // 5-minute background refresh
    const handleReactiveBadgeRefresh = () => {
      lastBadgesFetchTimeRef.current = 0; // reset throttle on explicit event
      fetchAgentBadges();
    };
    window.addEventListener('samwad-refresh-badges', handleReactiveBadgeRefresh);
    window.addEventListener('app_workspace_change_event', handleReactiveBadgeRefresh);
    return () => {
      isCancelled = true;
      clearInterval(interval);
      window.removeEventListener('samwad-refresh-badges', handleReactiveBadgeRefresh);
      window.removeEventListener('app_workspace_change_event', handleReactiveBadgeRefresh);
    };
  }, [agentsListKey, tenantCode, userEmail, currentUserId, currentUserName, navigate]);

  return { agentBadges };
}
