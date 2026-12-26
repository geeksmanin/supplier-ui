import { BusinessOverviewData } from '../../cards/types';

export type ProfileSheetType =
  | 'edit'
  | 'statutory'
  | 'address'
  | 'contacts'
  | 'invoices'
  | 'orders'
  | 'subscriptions'
  | 'ledger'
  | null;

export interface BusinessProfileSheetModalProps {
  activeSheet: ProfileSheetType;
  business: BusinessOverviewData;
  addresses: any[];
  contacts: any[];
  canManage?: boolean;
  scope?: 'customer' | 'staff';
  onClose: () => void;
  onBusinessUpdated?: (updated: Partial<BusinessOverviewData>) => void;
  onSetPrimary?: () => void;
}

export const PROFILE_SHEET_TITLES: Record<Exclude<ProfileSheetType, null>, string> = {
  edit: 'Edit Business Overview',
  statutory: 'Statutory & Tax Licenses',
  address: 'Manage Company Addresses',
  contacts: 'Authorized Team Members',
  invoices: 'Sales Invoices',
  orders: 'Sales Orders',
  subscriptions: 'Subscriptions & Recurring',
  ledger: 'Party Financial Ledger',
};
