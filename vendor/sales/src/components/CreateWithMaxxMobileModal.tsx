import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, RefreshIcon } from '@geeksman/core-ui';
import { MaxxSyncModalDialog } from './MaxxSyncModalDialog';
import { mobileActionModalStyles as s } from './CreateWithMaxxMobileModal.styles';

export interface CreateWithMaxxMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'quotations' | 'orders' | 'enquiries';
  createLabel: string;
  createPath: string;
  onCreateClick?: () => void;
  organisations?: any[];
  onRefresh?: () => void;
}

export const CreateWithMaxxMobileModal: React.FC<CreateWithMaxxMobileModalProps> = ({
  isOpen,
  onClose,
  entityType,
  createLabel,
  createPath,
  onCreateClick,
  organisations,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [showMaxxModal, setShowMaxxModal] = useState(false);

  const handleCreate = () => {
    onClose();
    if (onCreateClick) onCreateClick();
    else navigate(`${createPath}${window.location.search}`);
  };

  return (
    <>
      {isOpen && (
        <>
          <div onClick={onClose} style={s.backdrop} />
          <div style={s.sheet}>
            <div style={s.handle} />
            <div style={s.headerRow}>
              <h3 style={s.title}>
                {entityType === 'quotations' ? 'Quotation Actions' : entityType === 'orders' ? 'Sales Order Actions' : 'Enquiry Actions'}
              </h3>
              <button type="button" onClick={onClose} style={s.closeBtn}>&times;</button>
            </div>
            <div style={s.list}>
              <button type="button" onClick={handleCreate} style={s.createBtn}>
                <div style={s.createIconBox}><PlusIcon size={20} strokeWidth={2.5} /></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{createLabel}</span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Create a new document manually</span>
                </div>
              </button>
              <button type="button" onClick={() => { onClose(); setShowMaxxModal(true); }} style={s.maxxBtn}>
                <div style={s.maxxIconBox}><RefreshIcon size={20} strokeWidth={2.5} /></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#3730a3' }}>Sync from Maxx</span>
                  <span style={{ fontSize: '0.78rem', color: '#6366f1' }}>Fetch records and lines directly from MaxxERP</span>
                </div>
              </button>
            </div>
          </div>
        </>
      )}
      <MaxxSyncModalDialog
        isOpen={showMaxxModal}
        onClose={() => setShowMaxxModal(false)}
        target={entityType === 'quotations' ? 'quotations' : 'orders'}
        organisations={organisations}
        onSyncTriggered={() => {
          setShowMaxxModal(false);
          if (onRefresh) onRefresh();
        }}
      />
    </>
  );
};
