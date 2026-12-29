import React from 'react';
import { RefreshIcon, SpinnerIcon } from '@geeksman/core-ui';
import { useMaxxTicketSync } from '../hooks/useMaxxTicketSync';
import { MaxxTicketSyncModal } from './MaxxTicketSyncModal';

export interface MaxxTicketSyncButtonProps {
  onSyncTriggered?: () => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  accountId?: number | string;
  mode?: 'all_tickets' | 'account_tickets' | 'single_voucher' | 'auto';
  organisations?: any[];
  syncType?: 'ticket' | 'enquiry';
}

export const MaxxTicketSyncButton: React.FC<MaxxTicketSyncButtonProps> = ({
  onSyncTriggered,
  style,
  className,
  buttonLabel,
  accountId,
  mode = 'auto',
  organisations,
  syncType = 'ticket',
}) => {
  const defaultBtnLabel = syncType === 'enquiry' ? 'Fetch Maxx Enquiry' : 'Sync Maxx Tickets';
  const labelToDisplay = buttonLabel || defaultBtnLabel;
  const sync = useMaxxTicketSync({ onSyncTriggered, accountId, mode, organisations, syncType });

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={sync.isMaxxEnabled ? () => sync.setShowModal(true) : undefined}
        disabled={!sync.isMaxxEnabled}
        style={{
          padding: '0.45rem 0.85rem',
          height: '34px',
          boxSizing: 'border-box',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: !sync.isMaxxEnabled ? '#94a3b8' : '#ffffff',
          background: !sync.isMaxxEnabled ? '#e2e8f0' : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
          border: 'none',
          borderRadius: '0.5rem',
          boxShadow: !sync.isMaxxEnabled ? 'none' : '0 1px 3px rgba(3, 105, 161, 0.25)',
          whiteSpace: 'nowrap',
          cursor: !sync.isMaxxEnabled ? 'not-allowed' : 'pointer',
          opacity: !sync.isMaxxEnabled ? 0.65 : 1,
          flexShrink: 0,
          transition: 'all 0.15s ease',
          ...style,
        }}
        title={
          !sync.isMaxxEnabled
            ? 'MaxxERP integration is not enabled'
            : sync.isEnquiry
            ? 'Sync Enquiries from MaxxERP'
            : 'Sync Support Tickets from MaxxERP'
        }
      >
        {sync.isSyncing ? <SpinnerIcon size={14} /> : <RefreshIcon size={14} strokeWidth={2.5} />}
        <span>{labelToDisplay}</span>
      </button>

      <MaxxTicketSyncModal accountId={accountId} {...sync} />
    </>
  );
};
