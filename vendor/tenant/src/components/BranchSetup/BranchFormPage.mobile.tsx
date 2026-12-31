import React from 'react';
import { OrganisationFormPageMobile } from '@geeksman/contacts';
import { Building2, Sliders } from 'lucide-react';
import type { BranchFormViewProps } from './BranchFormPage.types';
import { BranchOperationsMobile } from './BranchOperationsMobile';

export type { BranchFormViewProps as BranchFormMobileProps };

export const BranchFormPageMobile: React.FC<BranchFormViewProps> = ({
  orgFormProps,
  activeTab,
  setActiveTab,
  ...operationsProps
}) => (
  <OrganisationFormPageMobile
    {...orgFormProps}
    customTabs={[
      { id: 'general', label: 'General & Identity', icon: <Building2 size={15} /> },
      { id: 'operations', label: 'Operations & Settings', icon: <Sliders size={15} /> },
    ]}
    activeTab={activeTab}
    onTabChange={setActiveTab}
    tabContent={{
      operations: <BranchOperationsMobile {...operationsProps} />,
    }}
    saveButtonText={orgFormProps.isEdit ? 'Save Changes' : 'Create Branch'}
  />
);
