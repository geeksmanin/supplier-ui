import React from 'react';
import { VerifiedBlueTick, HelpDeskIcon } from '@geeksman/core-ui';

interface CommonAssistantRowProps {
  isActive: boolean;
  onSelect: () => void;
  lastMessageSnippet?: string;
}

export const CommonAssistantRow: React.FC<CommonAssistantRowProps> = ({
  isActive,
  onSelect,
  lastMessageSnippet = 'Raise a new ticket or ask inquiries 24/7',
}) => {
  return (
    <div
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 14px',
        backgroundColor: isActive ? '#f0fdf4' : '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        borderLeft: isActive ? '4px solid #008069' : '4px solid transparent',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
      }}
    >
      <HelpDeskIcon size={42} style={{ flexShrink: 0 }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
            <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#111b21', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Help Desk Assistant
            </span>
            <VerifiedBlueTick size={13} />
          </div>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 6px',
              borderRadius: '8px',
              backgroundColor: '#e6f4ea',
              color: '#008069',
              border: '1px solid #b7ebc6',
            }}
          >
            Pinned AI
          </span>
        </div>

        <div
          style={{
            fontSize: '12px',
            color: isActive ? '#008069' : '#64748b',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {lastMessageSnippet}
        </div>
      </div>
    </div>
  );
};
