import React, { useState } from 'react';
import { MoreVertical, Edit3, Trash2 } from 'lucide-react';
import { ViewIcon } from '@geeksman/core-ui';
import { Contact } from './useContactList';

interface ContactListRowActionsProps {
  row: Contact;
  onView: (row: Contact) => void;
  onEdit: (row: Contact) => void;
  onDelete: (id: string) => void;
  onOpenPortalLogin: (row: Contact) => void;
}

export const ContactListRowActions: React.FC<ContactListRowActionsProps> = ({
  row,
  onView,
  onEdit,
  onDelete,
  onOpenPortalLogin,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', position: 'relative' }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => onView(row)}
        style={{
          backgroundColor: 'var(--color-surface-secondary, white)',
          border: '1px solid var(--color-border, lightgrey)',
          cursor: 'pointer',
          color: 'var(--color-text-secondary, inherit)',
          padding: '0.35rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
        }}
        title="View Details"
      >
        <ViewIcon width="14" height="14" />
      </button>

      <button
        type="button"
        onClick={() => onOpenPortalLogin(row)}
        style={{
          backgroundColor: 'var(--color-primary-bg, white)',
          border: '1px solid var(--color-border, lightgrey)',
          cursor: 'pointer',
          color: 'var(--color-primary, royalblue)',
          padding: '0.35rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
        }}
        title="Setup Portal Login"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        style={{
          backgroundColor: 'var(--color-surface-secondary, white)',
          border: '1px solid var(--color-border, lightgrey)',
          cursor: 'pointer',
          color: 'var(--color-text-secondary, inherit)',
          padding: '0.35rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
        }}
        title="More Actions"
        aria-label="More Actions"
      >
        <MoreVertical size={14} />
      </button>

      {menuOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '4px',
            minWidth: '130px',
            backgroundColor: 'var(--color-surface, white)',
            border: '1px solid var(--color-border, lightgrey)',
            borderRadius: '8px',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
            zIndex: 40,
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onEdit(row);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '0.8rem',
              textAlign: 'left',
              borderRadius: '6px',
            }}
          >
            <Edit3 size={13} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onDelete(row.id);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'transparent',
              color: 'var(--color-danger, crimson)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              textAlign: 'left',
              borderRadius: '6px',
            }}
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};
