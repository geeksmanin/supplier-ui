import type React from 'react';
import type {
  TenantDomainRecord,
  TenantRecord,
  TenantSettingsFormData,
} from '../../types/tenant';

export interface TenantSettingsViewProps {
  tenants: TenantRecord[];
  selectedTenantId: string;
  tenant: TenantRecord | null;
  formData: TenantSettingsFormData;
  domains: TenantDomainRecord[];
  listLoading: boolean;
  loading: boolean;
  saving: boolean;
  domainsLoading: boolean;
  uploadingTarget: 'app' | 'staff' | 'customer' | null;
  error: string;
  newDomain: string;
  setNewDomain: (val: string) => void;
  newDomainAppType: string;
  setNewDomainAppType: (val: string) => void;
  newDomainIsPrimary: boolean;
  setNewDomainIsPrimary: (val: boolean) => void;
  deleteDomainTarget: TenantDomainRecord | null;
  setDeleteDomainTarget: (domain: TenantDomainRecord | null) => void;
  resetModalOpen: boolean;
  setResetModalOpen: (open: boolean) => void;
  resetPassword: string;
  setResetPassword: (val: string) => void;
  seedModalOpen: boolean;
  setSeedModalOpen: (open: boolean) => void;
  adminActionLoading: boolean;
  onSelectTenant: (tenantId: string) => void;
  onRefresh: () => void;
  onFieldChange: <K extends keyof TenantSettingsFormData>(key: K, value: TenantSettingsFormData[K]) => void;
  onSaveSettings: (e?: React.FormEvent) => void;
  onUploadLogo: (file: File, target: 'app' | 'staff' | 'customer') => void;
  onAddDomain: (e: React.FormEvent) => void;
  onConfirmDeleteDomain: () => void;
  onConfirmResetDatabase: () => void;
  onConfirmSeedDemo: () => void;
  onBackToList: () => void;
}
