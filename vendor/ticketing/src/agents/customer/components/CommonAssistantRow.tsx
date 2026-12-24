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
        gap: '10px',
        padding: '9px 12px',
        backgroundColor: isActive ? '#f0fdf4' : '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        borderLeft: isActive ? '3px solid #008069' : '3px solid transparent',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
      }}
    >
      <HelpDeskIcon size={36} style={{ flexShrink: 0 }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0, marginBottom: '2px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#111b21', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Help Desk Assistant
          </span>
          <VerifiedBlueTick size={13} />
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
