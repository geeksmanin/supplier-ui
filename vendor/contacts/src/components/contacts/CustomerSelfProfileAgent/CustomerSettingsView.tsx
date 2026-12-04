import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useCustomerSettingsView } from './useCustomerSettingsView';
import { CustomerSettingsViewProps } from './CustomerSettingsView.types';
import { CustomerSettingsViewDesktop } from './CustomerSettingsView.desktop';
import { CustomerSettingsViewMobile } from './CustomerSettingsView.mobile';

export type { CustomerSettingsViewProps };

export const CustomerSettingsView: React.FC<CustomerSettingsViewProps> = ({
  header,
  navigate,
}) => {
  const isMobile = useIsMobile();
  const { currentUser, selfProfile, orgData, handleLogout } = useCustomerSettingsView(navigate);
  const initials = selfProfile.display_name?.[0]?.toUpperCase() || '';
  const tenantCode = currentUser?.tenantCode || 'Default';

  const contentProps = {
    header,
    navigate,
    initials,
    tenantCode,
    selfProfile,
    orgData,
    handleLogout,
  };

  if (isMobile) {
    return <CustomerSettingsViewMobile {...contentProps} />;
  }
  return <CustomerSettingsViewDesktop {...contentProps} />;
};

export default CustomerSettingsView;
