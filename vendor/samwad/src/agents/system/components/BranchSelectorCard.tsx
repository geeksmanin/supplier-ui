import React from 'react';
import { MapPin, Check } from 'lucide-react';

interface BranchSelectorCardProps {
  isMultiBranch?: boolean;
  availableBranches?: Array<{ code: string; name: string; is_head_office?: boolean }>;
  activeBranch?: string;
  tenantCode: string;
  onBranchSwitch: (code: string) => void;
}

export const BranchSelectorCard: React.FC<BranchSelectorCardProps> = ({
  isMultiBranch,
  availableBranches,
  activeBranch,
  tenantCode,
  onBranchSwitch,
}) => {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#1E293B',
          marginBottom: 10,
          textTransform: 'uppercase',
        }}
      >
        <MapPin size={16} color="#008069" />
        <span>Select Operating Branch</span>
      </div>

      {isMultiBranch && availableBranches && availableBranches.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                  padding: '8px 12px',
                  borderRadius: 8,
                  backgroundColor: isSelected ? '#EFF6FF' : '#F8FAFC',
                  border: isSelected ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 650,
                      color: isSelected ? '#1E3A8A' : '#111B21',
                    }}
                  >
                    {b.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                    Code: {b.code} {b.is_head_office ? '• Head Office' : ''}
                  </div>
                </div>
                {isSelected ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      color: '#2563EB',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                    }}
                  >
                    <Check size={16} color="#2563EB" />
                    Active
                  </div>
                ) : (
                  <span style={{ fontSize: '0.72rem', color: '#64748B' }}>Switch</span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
          Single Branch Workspace (`{activeBranch || tenantCode}`). Multi-branch switching is managed by enterprise administrators.
        </div>
      )}
    </div>
  );
};
