import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useMaxxSalesSync } from '../hooks/useMaxxSalesSync';
import { MaxxSyncModalDialogDesktop } from './MaxxSyncModalDialog.desktop';
import { MaxxSyncModalDialogMobile } from './MaxxSyncModalDialog.mobile';

export interface MaxxSyncModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncTriggered?: () => void;
  onOrgSynced?: (org: any) => void;
  accountId?: number | string;
  mode?: 'all_orders' | 'account_order' | 'phone_org' | 'auto' | 'all_enquiries' | 'account_enquiry';
  target?: 'orders' | 'quotations';
  organisations?: any[];
}

export type MaxxSyncModalViewProps = MaxxSyncModalDialogProps & ReturnType<typeof useMaxxSalesSync>;

export const MaxxSyncModalDialog: React.FC<MaxxSyncModalDialogProps> = (props) => {
  const isMobile = useIsMobile();
  const state = useMaxxSalesSync(props);

  if (!props.isOpen) return null;

  const viewProps = { ...props, ...state };
  return isMobile ? <MaxxSyncModalDialogMobile {...viewProps} /> : <MaxxSyncModalDialogDesktop {...viewProps} />;
};
