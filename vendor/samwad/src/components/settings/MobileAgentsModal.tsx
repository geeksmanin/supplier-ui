import React from 'react';
import { Bot, X, Check, ShieldAlert } from 'lucide-react';
import { useSamwadSettingsModal } from '../../hooks/useSamwadSettingsModal';
import { styles } from '../SettingsMobile.styles';

export interface MobileAgentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantCode: string;
}

export const MobileAgentsModal: React.FC<MobileAgentsModalProps> = ({
  isOpen,
  onClose,
  tenantCode,
}) => {
  const { agentsList, handleToggleAgent } = useSamwadSettingsModal({ isOpen, tenantCode });

  if (!isOpen) return null;

  const activeCount = agentsList.filter((a) => a.isEnabled).length;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={{ ...styles.modalSheet, maxHeight: '82vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: 'var(--brand-surface-subtle, rgb(236, 253, 245))', color: 'var(--brand-primary, rgb(0, 128, 105))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={17} />
            </div>
            <div>
              <h3 style={styles.modalTitle}>Operational Agents Visibility</h3>
              <div style={{ fontSize: 11, color: 'var(--text-secondary, rgb(100, 116, 139))', marginTop: 1 }}>
                Workspace: <strong>{tenantCode || 'default'}</strong> • {activeCount} of {agentsList.length} active
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="rgb(100, 116, 139)" />
          </button>
        </div>

        {/* Info Banner */}
        <div style={{ margin: '10px 16px 0', padding: '8px 12px', backgroundColor: 'var(--surface-muted, rgb(248, 250, 252))', borderRadius: 8, border: '1px solid var(--border-subtle, rgb(226, 232, 240))', fontSize: 11.5, color: 'var(--text-muted, rgb(71, 85, 105))', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={15} color="rgb(0, 128, 105)" style={{ flexShrink: 0 }} />
          <span>Active assistants appear in Chats and the Agents tab. Inactive assistants are hidden.</span>
        </div>

        {/* Agent Items List */}
        <div style={{ ...styles.modalBody, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {agentsList.map((ag) => {
            const isChecked = ag.isEnabled;
            return (
              <div
                key={ag.id}
                onClick={() => handleToggleAgent(ag)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  backgroundColor: isChecked ? '#FFFFFF' : '#F8FAFC',
                  border: isChecked ? '1.5px solid #008069' : '1px solid #E2E8F0',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, paddingRight: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: isChecked ? '#E8FAF4' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                    {ag.avatarIcon}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: isChecked ? '#0F172A' : '#64748B' }}>{ag.name}</span>
                      <span style={{ fontSize: 9.5, fontWeight: 700, padding: '1px 5px', borderRadius: 4, backgroundColor: isChecked ? '#D1FAE5' : '#F1F5F9', color: isChecked ? '#065F46' : '#94A3B8' }}>
                        {isChecked ? 'ACTIVE' : 'HIDDEN'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: isChecked ? '#64748B' : '#94A3B8', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ag.description}
                    </div>
                  </div>
                </div>

                {/* Toggle Pill */}
                <div role="switch" aria-checked={isChecked} style={{ width: 40, height: 24, borderRadius: 12, backgroundColor: isChecked ? 'var(--brand-primary, #008069)' : 'var(--border-strong, #CBD5E1)', position: 'relative', transition: 'background-color 0.2s', flexShrink: 0 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: 2, left: isChecked ? 18 : 2, transition: 'left 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {isChecked && <Check size={12} color="#008069" strokeWidth={3} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Done Footer */}
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border-subtle, rgb(241, 245, 249))', backgroundColor: 'white', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} style={{ backgroundColor: 'var(--brand-primary, rgb(0, 128, 105))', color: 'white', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
