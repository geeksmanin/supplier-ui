import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AgentLocation, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { useAgentStockSettingsForm } from '../../hooks/useAgentStockSettingsForm';
import { AgentStockSettingsDrawerDesktop } from './AgentStockSettingsDrawer.desktop';
import { AgentStockSettingsDrawerMobile } from './AgentStockSettingsDrawer.mobile';

export interface AgentStockSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  locationsList: AgentLocation[];
  settings: AgentStockSettings | null;
  onSave: (settings: AgentStockSettings) => Promise<boolean>;
}

export type AgentStockSettingsDrawerViewProps = AgentStockSettingsDrawerProps & {
  formProps: ReturnType<typeof useAgentStockSettingsForm>;
};

export const AgentStockSettingsDrawer: React.FC<AgentStockSettingsDrawerProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const formProps = useAgentStockSettingsForm(props);

  if (!props.isOpen) return null;

  return isMobile ? (
    <AgentStockSettingsDrawerMobile {...props} formProps={formProps} />
  ) : (
    <AgentStockSettingsDrawerDesktop {...props} formProps={formProps} />
  );
};

export default AgentStockSettingsDrawer;
