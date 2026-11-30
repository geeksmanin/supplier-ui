import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useDashboardData } from '../../hooks/useDashboardData';
import { DashboardDesktop } from './Dashboard.desktop';
import { DashboardMobile } from './Dashboard.mobile';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  employee_id: string;
  timezone: string;
  role_ids: string[];
  status: 'active' | 'inactive';
  created_at?: string;
  created_by?: { name?: string };
}

export interface Role {
  id: string;
  name: string;
  permissions: string[];
  is_system_defined?: boolean;
}

export interface TenantInfo {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  workspace: string;
  service: string;
  active?: boolean;
  is_platform?: boolean;
  app_name?: string;
  logo_url?: string;
  favicon_url?: string;
  staff_app_name?: string;
  staff_logo_url?: string;
  customer_app_name?: string;
  customer_logo_url?: string;
}

export interface DashboardProps {
  tab?: 'dashboard' | 'users' | 'roles' | 'tenant' | 'super_tenants' | 'shortcuts';
}

export const Dashboard: React.FC<DashboardProps> = ({ tab }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const dashboardProps = useDashboardData(tab);

  return isDesktop ? <DashboardDesktop {...dashboardProps} /> : <DashboardMobile {...dashboardProps} />;
};
