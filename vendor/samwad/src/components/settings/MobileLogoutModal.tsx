import React, { useState } from 'react';
import { X } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface MobileLogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (clearWorkspaceData: boolean) => void;
}

export const MobileLogoutModal: React.FC<MobileLogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [clearWorkspaceData, setClearWorkspaceData] = useState(false);

  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>Confirm Logout</h3>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <p style={{ fontSize: '14px', color: '#334155', lineHeight: '1.5', margin: '0 0 12px' }}>
            Are you sure you want to log out of <strong>संवाद (Samwad)</strong>? You will need to sign in again to access chats and channels.
          </p>
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: 10,
              borderRadius: 8,
              border: clearWorkspaceData ? '1px solid #FCA5A5' : '1px solid #E2E8F0',
              backgroundColor: clearWorkspaceData ? '#FEF2F2' : '#F8FAFC',
              cursor: 'pointer',
              fontSize: '12.5px',
              color: '#334155',
            }}
          >
            <input
              type="checkbox"
              checked={clearWorkspaceData}
              onChange={(e) => setClearWorkspaceData(e.target.checked)}
              style={{ marginTop: 2, accentColor: '#DC2626' }}
            />
            <span>
              <strong>Delete all local workspace data</strong>
              <br />
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                Wipes local SQLite chats &amp; cached media. Leave unchecked for instant next login.
              </span>
            </span>
          </label>
        </div>
        <div style={styles.modalFooter}>
          <button type="button" onClick={onClose} style={styles.btnSecondary}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(clearWorkspaceData)}
            style={{ ...styles.btnPrimary, backgroundColor: '#DC2626' }}
          >
            Yes, Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
