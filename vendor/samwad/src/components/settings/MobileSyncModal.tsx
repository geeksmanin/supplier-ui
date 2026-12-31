import React from 'react';
import { Database, CheckCircle2, X } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface MobileSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  cachedCount: number | null;
  pendingOutboxCount?: number;
  onManualRefresh: () => void;
  onResetCache?: () => void;
}

export const MobileSyncModal: React.FC<MobileSyncModalProps> = ({
  isOpen,
  onClose,
  cachedCount,
  pendingOutboxCount = 0,
  onManualRefresh,
  onResetCache,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#16A34A" />
            <h3 style={styles.modalTitle}>Offline Sync Details</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <div style={styles.syncDetailBox}>
            <div style={styles.syncDetailItem}>
              <span style={styles.syncKey}>Storage Engine</span>
              <span style={styles.syncVal}>Browser IndexedDB</span>
            </div>
            <div style={styles.syncDetailItem}>
              <span style={styles.syncKey}>Database Name</span>
              <span style={styles.syncVal}>SamwadThreadsStore</span>
            </div>
            <div style={styles.syncDetailItem}>
              <span style={styles.syncKey}>Cached Threads</span>
              <span style={{ ...styles.syncVal, color: '#008069', fontWeight: 700 }}>
                {cachedCount !== null ? cachedCount : 'Active'}
              </span>
            </div>
            <div style={styles.syncDetailItem}>
              <span style={styles.syncKey}>Pending Outbox</span>
              <span
                style={{
                  ...styles.syncVal,
                  color: pendingOutboxCount > 0 ? '#D97706' : '#16A34A',
                  fontWeight: 700,
                }}
              >
                {pendingOutboxCount > 0 ? `${pendingOutboxCount} unsent` : '0 pending'}
              </span>
            </div>
            <div style={{ ...styles.syncDetailItem, borderBottom: 'none' }}>
              <span style={styles.syncKey}>Offline Readiness</span>
              <span style={{ ...styles.syncVal, color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={14} /> Full Local-First
              </span>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: '#64748B', lineHeight: '1.4', margin: '12px 0 0 0' }}>
            Messages and conversations are automatically cached in device storage so you can read them without network connectivity.
          </p>
        </div>
        <div style={{ ...styles.modalFooter, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button type="button" onClick={onManualRefresh} style={{ ...styles.btnPrimary, width: '100%' }}>
            Sync with Server Now
          </button>
          {onResetCache && (
            <button
              type="button"
              onClick={onResetCache}
              style={{ ...styles.btnSecondary, width: '100%', color: '#DC2626', borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }}
            >
              Clear Local Storage &amp; Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
