import React from 'react';
import { OrganisationFormPageDesktop } from '@geeksman/contacts';
import { Building2, Sliders } from 'lucide-react';
import type { BranchFormViewProps } from './BranchFormPage.types';
import { BranchOperationsDesktop } from './BranchOperationsDesktop';

export type { BranchFormViewProps as BranchFormDesktopProps };

export const BranchFormPageDesktop: React.FC<BranchFormViewProps> = ({
  orgFormProps,
  activeTab,
  setActiveTab,
  ...operationsProps
}) => (
  <OrganisationFormPageDesktop
    {...orgFormProps}
    customTabs={[
      { id: 'general', label: 'General & Legal Identity', icon: <Building2 size={16} /> },
      { id: 'operations', label: 'Branch Operations & Settings', icon: <Sliders size={16} /> },
    ]}
    activeTab={activeTab}
    onTabChange={setActiveTab}
    tabContent={{
      operations: <BranchOperationsDesktop {...operationsProps} />,
    }}
    saveButtonText={orgFormProps.isEdit ? 'Save Changes (Ctrl+S)' : 'Create Branch (Ctrl+S)'}
  />
);
