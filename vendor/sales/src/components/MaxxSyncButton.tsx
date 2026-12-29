import React, { useState } from 'react';
import { RefreshIcon } from '@geeksman/core-ui';
import { useMaxxStatus } from '../hooks/useMaxxStatus';
import { MaxxSyncModalDialog } from './MaxxSyncModalDialog';

export interface MaxxSyncButtonProps {
  onSyncTriggered?: () => void;
  onOrgSynced?: (org: any) => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  accountId?: number | string;
  mode?: 'all_orders' | 'account_order' | 'phone_org' | 'auto' | 'all_enquiries' | 'account_enquiry';
  target?: 'orders' | 'quotations';
  organisations?: any[];
}

export const MaxxSyncButton: React.FC<MaxxSyncButtonProps> = ({
  onSyncTriggered,
  onOrgSynced,
  style,
  className,
  buttonLabel,
  accountId,
  mode = 'auto',
  target = 'orders',
  organisations,
}) => {
  const { isMaxxEnabled } = useMaxxStatus();
  const [showModal, setShowModal] = useState(false);

  const isAccountMode = accountId !== undefined && accountId !== null && accountId !== '';
  const defaultBtnLabel = target === 'quotations' ? (isAccountMode ? 'Sync Enquiries' : 'Maxx Sync') : isAccountMode ? 'Sync Account' : 'Maxx Sync';
  const labelToDisplay = buttonLabel || defaultBtnLabel;

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={isMaxxEnabled ? () => setShowModal(true) : undefined}
        disabled={!isMaxxEnabled}
        style={{
          padding: '0.35rem 0.75rem',
          height: '34px',
          boxSizing: 'border-box',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: !isMaxxEnabled ? '#94a3b8' : '#ffffff',
          background: !isMaxxEnabled ? '#e2e8f0' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          border: 'none',
          borderRadius: '6px',
          boxShadow: !isMaxxEnabled ? 'none' : '0 1px 3px rgba(79, 70, 229, 0.25)',
          whiteSpace: 'nowrap',
          cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
          opacity: !isMaxxEnabled ? 0.65 : 1,
          flexShrink: 0,
          ...style,
        }}
        title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Sync Sales Orders from MaxxERP'}
      >
        <RefreshIcon size={14} strokeWidth={2.5} />
        <span>{labelToDisplay}</span>
      </button>

      <MaxxSyncModalDialog
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSyncTriggered={onSyncTriggered}
        onOrgSynced={onOrgSynced}
        accountId={accountId}
        mode={mode}
        target={target}
        organisations={organisations}
      />
    </>
  );
};

export const MaxxOrderSyncButton = MaxxSyncButton;
export const MaxxAllOrdersSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => (
  <MaxxSyncButton {...props} mode="all_orders" />
);
export const MaxxAccountOrderSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => (
  <MaxxSyncButton {...props} mode="account_order" />
);
export const MaxxOrganisationSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => (
  <MaxxSyncButton {...props} mode="phone_org" />
);
