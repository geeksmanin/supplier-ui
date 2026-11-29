import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseAgentWorkspace, PurchaseAgentWorkspaceState } from '../../../hooks/usePurchaseAgentWorkspace';
import { PurchaseOrderAgentViewDesktop } from './PurchaseOrderAgentView.desktop';
import { PurchaseOrderAgentViewMobile } from './PurchaseOrderAgentView.mobile';

export interface PurchaseOrderAgentViewProps {
  hideHeader?: boolean;
  workspace?: PurchaseAgentWorkspaceState;
}

export const PurchaseOrderAgentView: React.FC<PurchaseOrderAgentViewProps> = ({ hideHeader = false }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const workspace = usePurchaseAgentWorkspace({ pinnedTab: 'orders', isDesktop });

  if (isDesktop) {
    return <PurchaseOrderAgentViewDesktop hideHeader={hideHeader} workspace={workspace} />;
  }

  return <PurchaseOrderAgentViewMobile hideHeader={hideHeader} workspace={workspace} />;
};

export default PurchaseOrderAgentView;
export * from './PurchaseOrderAgentView.desktop';
export * from './PurchaseOrderAgentView.mobile';
