import React from 'react';

export interface CustomerSettingsViewProps {
  header?: React.ReactNode;
  navigate: (path: string) => void;
}

export interface CustomerSettingsContentProps {
  header?: React.ReactNode;
  navigate: (path: string) => void;
  initials: string;
  tenantCode: string;
  selfProfile: {
    display_name: string;
    email: string;
    phone: string;
    photo?: string;
  };
  orgData: {
    legal_name: string;
    trade_name: string;
    gstin: string;
    pan: string;
    billing_address: string;
  };
  handleLogout: () => void;
}
