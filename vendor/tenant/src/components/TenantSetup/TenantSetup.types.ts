import type React from 'react';
import type { TenantOnboardFormState } from '../../types/tenant';

export interface TenantSetupViewProps {
  formData: TenantOnboardFormState;
  setField: <K extends keyof TenantOnboardFormState>(key: K, value: TenantOnboardFormState[K]) => void;
  loading: boolean;
  error: string;
  hasDraft: boolean;
  draftTime: string | null;
  onRestoreDraft: () => void;
  onDismissDraft: () => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}
