import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useCRMAnalyticsDashboard } from './useCRMAnalyticsDashboard';
import { CRMAnalyticsDashboardDesktop } from './CRMAnalyticsDashboard.desktop';
import { CRMAnalyticsDashboardMobile } from './CRMAnalyticsDashboard.mobile';

export const CRMAnalyticsDashboard: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    analytics,
    logs,
    loading,
    error,
    isLive,
    handleToggleLive,
    loadData,
  } = useCRMAnalyticsDashboard();

  const props = {
    analytics,
    logs,
    loading,
    error,
    isLive,
    onToggleLive: handleToggleLive,
    onRefresh: loadData,
  };

  return isDesktop ? (
    <CRMAnalyticsDashboardDesktop {...props} />
  ) : (
    <CRMAnalyticsDashboardMobile {...props} />
  );
};
