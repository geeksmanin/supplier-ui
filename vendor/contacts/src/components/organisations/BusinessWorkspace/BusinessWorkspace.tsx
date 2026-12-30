import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BusinessWorkspaceProps } from './workspace.types';
import { useBusinessWorkspace } from './useBusinessWorkspace';
import { BusinessWorkspaceDesktop } from './BusinessWorkspace.desktop';
import { BusinessWorkspaceMobile } from './BusinessWorkspace.mobile';

export const BusinessWorkspace: React.FC<BusinessWorkspaceProps> = ({ initialMode, profileApi, onBack }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const workspace = useBusinessWorkspace(initialMode || (isDesktop ? 'view' : 'directory'), profileApi);

  return isDesktop ? (
    <BusinessWorkspaceDesktop {...workspace} />
  ) : (
    <BusinessWorkspaceMobile {...workspace} onBack={onBack} />
  );
};

export default BusinessWorkspace;
