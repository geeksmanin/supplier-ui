import React from 'react';
import { DataListFilterOption } from '@geeksman/core-ui';
import { Quotation } from './QuotationList.types';

export const MOBILE_QUOTATION_STATUS_TABS: DataListFilterOption[] = [
  { label: 'All', value: '' },
  { label: 'New', value: 'NEW' },
  { label: 'Partially Processed', value: 'PARTIALLY_PROCESSED' },
  { label: 'Processed', value: 'PROCESSED' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Sent', value: 'SENT' },
  { label: 'Revised', value: 'REVISED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Declined', value: 'DECLINED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

interface QuotationVersionsMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedQuotationNum: string;
  versionsList: Quotation[];
  onSelectVersion: (id: number | string) => void;
}

export const QuotationVersionsMobileModal: React.FC<QuotationVersionsMobileModalProps> = ({
  isOpen,
  onClose,
  selectedQuotationNum,
  versionsList,
  onSelectVersion,
}) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10005,
      padding: '1rem',
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        padding: '1.25rem',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '420px',
        maxHeight: '80vh',
        overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>Versions - {selectedQuotationNum}</h3>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94a3b8' }}
          >
            &times;
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {versionsList.map((ver) => (
            <div
              key={ver.id}
              onClick={() => onSelectVersion(ver.id)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                backgroundColor: ver.is_active ? '#f0fdf4' : '#f8fafc',
                borderRadius: '10px',
                border: ver.is_active ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>
                  Version {ver.version}{' '}
                  {ver.is_active && (
                    <span style={{ fontSize: '0.65rem', color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.05rem 0.3rem', borderRadius: '4px', marginLeft: '0.4rem' }}>
                      Active
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  {ver.quotation_date ? new Date(ver.quotation_date).toLocaleDateString('en-GB') : '-'}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>₹ {Number(ver.total_amount || 0).toFixed(2)}</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>{ver.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
