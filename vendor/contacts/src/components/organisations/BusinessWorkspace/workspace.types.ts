import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import {
  BusinessOverviewData,
  BusinessProfileApiAdapter,
  StatutoryLicenseData,
  AddressItemData,
  ContactPersonItemData,
  BankAccountItemData,
} from '../cards/types';

export type WorkspaceViewMode = 'directory' | 'create' | 'update' | 'view';

export interface BusinessWorkspaceProps {
  agent?: AgentConfig;
  context?: AgentContext;
  onBack?: () => void;
  initialMode?: WorkspaceViewMode;
  profileApi?: BusinessProfileApiAdapter;
}

export interface CreateOrganisationFormData {
  // 1. Company Identity
  name: string;
  trade_name: string;
  constitution: string;
  // 2. Statutory & Tax
  tax_number: string; // GSTIN
  pan: string;
  // 3. Registered Office Address
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  // 4. Primary Contact Person
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  // 5. Bank Account Details (optional)
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
}

export interface BusinessWorkspaceState {
  viewMode: WorkspaceViewMode;
  selectedBusinessId: string | null;
  searchQuery: string;
}

export type {
  BusinessOverviewData,
  StatutoryLicenseData,
  AddressItemData,
  ContactPersonItemData,
  BankAccountItemData,
};

