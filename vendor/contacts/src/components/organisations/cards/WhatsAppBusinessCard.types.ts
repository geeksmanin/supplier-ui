import {
  BusinessOverviewData,
  StatutoryLicenseData,
  AddressItemData,
  ContactPersonItemData,
  BankAccountItemData,
} from './types';

export interface WhatsAppBusinessCardProps {
  business: BusinessOverviewData;
  statutory?: Partial<StatutoryLicenseData> | null;
  addresses?: AddressItemData[];
  primaryContact?: ContactPersonItemData | null;
  bankAccount?: BankAccountItemData | null;
  isPrimary?: boolean;
  onEdit?: () => void;
  onManageStatutory?: () => void;
  onManageAddresses?: () => void;
  onManageContacts?: () => void;
  onSetPrimary?: () => void;
  onCopyNotify?: (label: string) => void;
}
