import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AgentLocation, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { AgentStockSettingsDrawerDesktop } from './AgentStockSettingsDrawer.desktop';
import { AgentStockSettingsDrawerMobile } from './AgentStockSettingsDrawer.mobile';

export interface AgentStockSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  locationsList: AgentLocation[];
  settings: AgentStockSettings | null;
  onSave: (settings: AgentStockSettings) => Promise<boolean>;
}

export const AgentStockSettingsDrawer: React.FC<AgentStockSettingsDrawerProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (!props.isOpen) return null;

  if (isMobile) {
    return <AgentStockSettingsDrawerMobile {...props} />;
  }

  return <AgentStockSettingsDrawerDesktop {...props} />;
};

export default AgentStockSettingsDrawer;
