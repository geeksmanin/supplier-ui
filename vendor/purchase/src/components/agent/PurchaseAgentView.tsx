import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseAgentWorkspace, PurchaseAgentWorkspaceState } from '../../hooks/usePurchaseAgentWorkspace';
import { PurchaseAgentViewDesktop } from './PurchaseAgentView.desktop';
import { PurchaseAgentViewMobile } from './PurchaseAgentView.mobile';

export interface PurchaseAgentViewProps {
  hideHeader?: boolean;
  workspace?: PurchaseAgentWorkspaceState;
}

export const PurchaseAgentView: React.FC<PurchaseAgentViewProps> = ({ hideHeader = false }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const workspace = usePurchaseAgentWorkspace({ enableAutoSelection: true, isDesktop });

  return isDesktop ? (
    <PurchaseAgentViewDesktop hideHeader={hideHeader} workspace={workspace} />
  ) : (
    <PurchaseAgentViewMobile hideHeader={hideHeader} workspace={workspace} />
  );
};

export * from './PurchaseAgentView.desktop';
export * from './PurchaseAgentView.mobile';
export * from './PurchaseAgentStream';
export * from './PurchaseAgentStreamCard';
export * from './settings/PurchaseAgentSettingsDrawer';
export * from './QuickPurchaseCard';
