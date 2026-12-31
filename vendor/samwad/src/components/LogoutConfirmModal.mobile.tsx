import React from 'react';
import { LogOut, X } from 'lucide-react';
import { LogoutConfirmModalViewProps } from './LogoutConfirmModal.types';

export const LogoutConfirmModalMobile: React.FC<LogoutConfirmModalViewProps> = ({
  onClose,
  onConfirm,
  clearWorkspaceData,
  onToggleClearWorkspaceData,
}) => (
  <div
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 10050,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        borderTop: '1px solid #E2E8F0',
        boxShadow: '0 -12px 32px rgba(15, 23, 42, 0.2)',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LogOut size={17} color="#DC2626" />
          <span style={{ fontWeight: 700, fontSize: 15, color: '#0F172A' }}>Confirm Logout</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4, display: 'flex' }}>
          <X size={18} color="#64748B" />
        </button>
      </div>

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ margin: 0, fontSize: 13.5, color: '#334155', lineHeight: 1.5 }}>
          Are you sure you want to log out of <strong>संवाद (Samwad)</strong>?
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
            fontSize: 12.5,
            color: '#334155',
          }}
        >
          <input
            type="checkbox"
            checked={clearWorkspaceData}
            onChange={(e) => onToggleClearWorkspaceData(e.target.checked)}
            style={{ marginTop: 2, accentColor: '#DC2626' }}
          />
          <span>
            <strong style={{ color: '#0F172A' }}>Delete all local workspace data</strong>
            <br />
            <span style={{ fontSize: 11.5, color: '#64748B' }}>
              Wipes local SQLite chats &amp; cached media. Leave unchecked to keep your workspace intact for faster next login.
            </span>
          </span>
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '12px 16px 20px', borderTop: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
        <button type="button" onClick={onClose} style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} style={{ padding: '10px 14px', borderRadius: 8, border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
          Log Out
        </button>
      </div>
    </div>
  </div>
);
