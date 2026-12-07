import React from 'react';
import { CachedImage, resolveMediaUrl } from '@geeksman/core-ui';
import { StaffMember } from './ChatHub.types';
import { getInitials, getPastelColor } from './ChatHubSidebar';

export interface ChatHubDirectoryItemProps {
  staff: StaffMember;
  isLoading: boolean;
  isDisabled: boolean;
  onStartChat: (staff: StaffMember) => void;
}

export const ChatHubDirectoryItem: React.FC<ChatHubDirectoryItemProps> = ({
  staff,
  isLoading,
  isDisabled,
  onStartChat
}) => {
  const initials = getInitials(staff.name);
  const colors = getPastelColor(staff.name);

  return (
    <div
      onClick={() => !isDisabled && onStartChat(staff)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        borderRadius: '0.5rem',
        marginBottom: '4px',
        opacity: isDisabled && !isLoading ? 0.5 : 1
      }}
    >
      <div style={{
        width: '38px', height: '38px', borderRadius: '50%',
        backgroundColor: colors.bg,
        color: colors.text, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0,
        overflow: 'hidden'
      }}>
        {(staff.photo_url || staff.avatarUrl) ? (
          <CachedImage
            src={resolveMediaUrl(staff.photo_url || staff.avatarUrl || '')}
            alt={staff.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            fallback={<>{initials}</>}
          />
        ) : (
          initials
        )}
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary, black)' }}>{staff.name}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, gray)' }}>{staff.role}</div>
      </div>
      <button
        style={{
          backgroundColor: 'var(--primary, blue)',
          color: 'white',
          border: 'none',
          padding: '0.35rem 0.75rem',
          borderRadius: '0.375rem',
          fontSize: '0.75rem',
          fontWeight: 700,
          cursor: 'pointer'
        }}
      >
        {isLoading ? 'Starting…' : 'Start Chat'}
      </button>
    </div>
  );
};

