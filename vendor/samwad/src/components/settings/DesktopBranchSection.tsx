import React from 'react';
import { MapPin, Building2, Check } from 'lucide-react';

export interface DesktopBranchSectionProps {
  activeBranch?: string;
  activeBranchDetails?: { code: string; name: string; is_head_office?: boolean };
  availableBranches?: { code: string; name: string; is_head_office?: boolean }[];
  isMultiBranch?: boolean;
  onBranchSwitch: (code: string) => void;
}

export const DesktopBranchSection: React.FC<DesktopBranchSectionProps> = ({
  activeBranch,
  activeBranchDetails,
  availableBranches,
  isMultiBranch,
  onBranchSwitch,
}) => {
  return (
    <div style={{ backgroundColor: 'var(--surface-muted, rgb(248, 250, 252))', borderRadius: 14, padding: 16, border: '1px solid var(--border-subtle, rgb(226, 232, 240))' }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--text-primary, rgb(51, 65, 85))',
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          marginBottom: 8,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        <MapPin size={16} color="rgb(0, 128, 105)" />
        <span>Operating Branch (Tenancy Context)</span>
      </div>
      <div style={{ fontSize: 12.5, color: 'var(--text-secondary, rgb(100, 116, 139))', marginBottom: 12 }}>
        All inventory balances, warehouse picklists, and stock movement vouchers are scoped to this branch.
      </div>

      {isMultiBranch && availableBranches && availableBranches.length > 1 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {availableBranches.map((b) => {
            const isSelected = activeBranch === b.code;
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onBranchSwitch(b.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: isSelected ? 'var(--info-surface-subtle, rgb(239, 246, 255))' : 'white',
                  border: isSelected ? '1.5px solid var(--info-border, rgb(37, 99, 235))' : '1px solid var(--border-neutral, rgb(203, 213, 225))',
                  cursor: isSelected ? 'default' : 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected ? '0 1px 3px rgba(37, 99, 235, 0.1)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                  {/* Fixed Pill Badge: Prevents text spill/overlap for long codes like DELHI or MUMBAI */}
                  <div
                    style={{
                      minWidth: 54,
                      height: 30,
                      padding: '0 8px',
                      borderRadius: 8,
                      backgroundColor: isSelected ? 'var(--info-pill-bg, rgb(219, 234, 254))' : 'var(--surface-neutral, rgb(241, 245, 249))',
                      color: isSelected ? 'var(--info-text, rgb(29, 78, 216))' : 'var(--text-muted, rgb(71, 85, 105))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11.5,
                      fontWeight: 700,
                      letterSpacing: '0.02em',
                      flexShrink: 0,
                    }}
                  >
                    {b.code}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: isSelected ? 'var(--info-heading, rgb(30, 58, 138))' : 'var(--text-heading, rgb(30, 41, 59))' }}>
                      {b.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary, rgb(100, 116, 139))', marginTop: 1 }}>
                      Code: {b.code} {b.is_head_office ? '• Head Office' : ''}
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      backgroundColor: 'rgb(37, 99, 235)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={14} color="white" strokeWidth={2.5} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, backgroundColor: 'white', border: '1px solid var(--border-subtle, rgb(226, 232, 240))' }}>
          <Building2 size={22} color="rgb(0, 128, 105)" />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-heading, rgb(15, 23, 42))' }}>{activeBranchDetails?.name || activeBranch || 'Head Office'}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary, rgb(100, 116, 139))', marginTop: 1 }}>Code: {activeBranch || 'HQ'} (Assigned Operating Branch)</div>
          </div>
        </div>
      )}
    </div>
  );
};
