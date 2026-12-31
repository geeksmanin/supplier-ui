import React from 'react';
import { MapPin, X, Check, Building2 } from 'lucide-react';
import { BranchInfo } from '@geeksman/core-ui';
import { styles } from '../SettingsMobile.styles';

export interface MobileBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeBranch: string;
  activeBranchDetails: BranchInfo | null;
  availableBranches: BranchInfo[];
  isMultiBranch: boolean;
  onSelectBranch: (code: string) => void;
}

export const MobileBranchModal: React.FC<MobileBranchModalProps> = ({
  isOpen,
  onClose,
  activeBranch,
  activeBranchDetails,
  availableBranches,
  isMultiBranch,
  onSelectBranch,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="#008069" />
            <h3 style={styles.modalTitle}>Operating Branch</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <p style={styles.modalSubtitle}>
            Select your active operating branch. All stock vouchers, ledgers, and transactions are scoped to this branch. Switching will reload the application.
          </p>
          {isMultiBranch && availableBranches && availableBranches.length > 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '55vh', overflowY: 'auto' }}>
              {availableBranches.map((b) => {
                const isSelected = activeBranch === b.code;
                return (
                  <button
                    key={b.code}
                    type="button"
                    onClick={() => onSelectBranch(b.code)}
                    style={{
                      ...styles.optionRow,
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      borderColor: isSelected ? '#3B82F6' : '#E2E8F0',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: isSelected ? '#DBEAFE' : '#F1F5F9', color: isSelected ? '#1D4ED8' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
                        {b.code}
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: isSelected ? '#1E3A8A' : '#111B21' }}>{b.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          Branch Code: {b.code} {b.is_head_office ? '• Head Office' : ''}
                        </div>
                      </div>
                    </div>
                    {isSelected && <Check size={18} color="#2563EB" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Building2 size={24} color="#008069" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{activeBranchDetails?.name || activeBranch || 'Head Office'}</div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Assigned Branch: {activeBranch || 'HQ'} (Single Branch Access)</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
