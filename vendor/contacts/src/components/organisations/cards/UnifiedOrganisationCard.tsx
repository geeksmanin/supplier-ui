import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BusinessOverviewData, AddressItemData, ContactPersonItemData, BankAccountItemData, DocumentItemData } from './types';
import { useUnifiedOrganisationCard } from './useUnifiedOrganisationCard';
import { UnifiedOrganisationCardDesktopView } from './UnifiedOrganisationCard.desktop';
import { UnifiedOrganisationCardMobileView } from './UnifiedOrganisationCard.mobile';

export interface UnifiedOrganisationSavePayload extends Partial<BusinessOverviewData> {
  addresses?: AddressItemData[];
  contact?: {
    name?: string;
    phone?: string;
    email?: string;
    designation?: string;
  };
  bank?: {
    bank_name?: string;
    account_number?: string;
    ifsc_code?: string;
  };
  documents?: DocumentItemData[];
}

export interface UnifiedOrganisationCardProps {
  business: BusinessOverviewData;
  isEditing?: boolean;
  onSave?: (updated: UnifiedOrganisationSavePayload) => Promise<void>;
  onCancel?: () => void;
  onSetPrimary?: () => void;
  addresses?: AddressItemData[];
  contacts?: ContactPersonItemData[];
  bankAccounts?: BankAccountItemData[];
  documents?: DocumentItemData[];
}

export const UnifiedOrganisationCardDesktop: React.FC<UnifiedOrganisationCardProps> = (props) => {
  const state = useUnifiedOrganisationCard(props);
  return <UnifiedOrganisationCardDesktopView {...props} state={state} />;
};

export const UnifiedOrganisationCardMobile: React.FC<UnifiedOrganisationCardProps> = (props) => {
  const state = useUnifiedOrganisationCard(props);
  return <UnifiedOrganisationCardMobileView {...props} state={state} />;
};

export const UnifiedOrganisationCard: React.FC<UnifiedOrganisationCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <UnifiedOrganisationCardDesktop {...props} />
  ) : (
    <UnifiedOrganisationCardMobile {...props} />
  );
};
