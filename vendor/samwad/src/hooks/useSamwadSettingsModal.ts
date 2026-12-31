import { useState, useEffect } from 'react';
import { useBranch, useToast } from '@geeksman/core-ui';
import { useSamwadSettings } from './useSamwadSettings';
import { useOutboxSummary } from './useOutboxSync';
import {
  getAvailableAgentsMeta,
  getVisibleAgentIds,
  setVisibleAgentIds,
  AvailableAgentMeta,
} from '../agents/registry';

export interface UseSamwadSettingsModalProps {
  isOpen: boolean;
  tenantCode?: string;
}

export function useSamwadSettingsModal({ isOpen, tenantCode }: UseSamwadSettingsModalProps) {
  const branchContext = useBranch();
  const settingsContext = useSamwadSettings();
  const outbox = useOutboxSummary();
  const { showToast } = useToast();

  const [agentsList, setAgentsList] = useState<AvailableAgentMeta[]>(() =>
    getAvailableAgentsMeta(tenantCode)
  );

  useEffect(() => {
    if (isOpen) {
      setAgentsList(getAvailableAgentsMeta(tenantCode));
    }
  }, [isOpen, tenantCode]);

  const handleToggleAgent = (agent: AvailableAgentMeta) => {
    const currentEnabled = agentsList.filter((a) => a.isEnabled);
    if (agent.isEnabled && currentEnabled.length <= 1) {
      showToast('At least one operations assistant must remain active', 'warning');
      return;
    }

    const nextState = !agent.isEnabled;
    const currentVisibleIds = getVisibleAgentIds(tenantCode);
    const updatedIds = nextState
      ? Array.from(new Set([...currentVisibleIds, agent.slug, agent.id]))
      : currentVisibleIds.filter(
          (id) => id !== agent.id && id !== agent.slug && id !== `agent-${agent.slug}`
        );

    setVisibleAgentIds(updatedIds, tenantCode);
    setAgentsList(getAvailableAgentsMeta(tenantCode));
    showToast(
      `${agent.name} is now ${nextState ? 'visible' : 'hidden'} in this workspace`,
      'info'
    );
  };

  return {
    ...branchContext,
    ...settingsContext,
    outbox,
    agentsList,
    handleToggleAgent,
  };
}
