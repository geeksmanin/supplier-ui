import React from 'react';
import { Bot, ShieldCheck, ArrowLeft } from 'lucide-react';

interface SystemAgentHeaderProps {
  onBack?: () => void;
  activeBranch?: string;
  tenantCode: string;
}

export const SystemAgentHeader: React.FC<SystemAgentHeaderProps> = ({
  onBack,
  activeBranch,
  tenantCode,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        backgroundColor: '#F0F2F5',
        borderBottom: '1px solid #E9EDEF',
        zIndex: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              padding: '4px 6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Back"
          >
            <ArrowLeft size={20} color="#54656F" />
          </button>
        )}

        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: '#0F172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.25)',
          }}
        >
          <Bot size={22} color="#38BDF8" />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.94rem', fontWeight: 700, color: '#111B21' }}>
              Samvad Assistant
            </span>
            <span
              style={{
                fontSize: '0.66rem',
                fontWeight: 700,
                backgroundColor: '#E0F2FE',
                color: '#0284C7',
                padding: '1px 6px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              <ShieldCheck size={11} color="#0284C7" />
              SYSTEM
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#667781' }}>
            System Operations &amp; Settings • Online
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: '#EFF6FF',
            color: '#2563EB',
            border: '1px solid #BFDBFE',
            borderRadius: 6,
            padding: '2px 8px',
          }}
        >
          {activeBranch ? `Branch: ${activeBranch}` : tenantCode}
        </span>
      </div>
    </header>
  );
};
