import React, { useState, useRef, useEffect } from 'react';
import {
  ViewIcon,
  EditIcon,
  DeleteIcon,
  LockIcon,
  MoreVerticalIcon,
  useShortcutAction,
  useShortcutScope,
} from '@geeksman/core-ui';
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
  const [openUpwards, setOpenUpwards] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const td = containerRef.current.closest('td');
    const tr = containerRef.current.closest('tr');
    if (menuOpen) {
      if (td) td.style.zIndex = '1000';
      if (tr) tr.style.zIndex = '1000';
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpwards(spaceBelow < 180 && rect.top > 180);
    } else {
      if (td) td.style.zIndex = '';
      if (tr) tr.style.zIndex = '';
      setOpenUpwards(false);
    }
    return () => {
      if (td) td.style.zIndex = '';
      if (tr) tr.style.zIndex = '';
    };
  }, [menuOpen]);

  useShortcutScope('dropdown:contact-row-actions', menuOpen);
  useShortcutAction('dropdown.contact_row_actions.close', () => setMenuOpen(false), {
    scope: 'dropdown:contact-row-actions',
    defaultShortcut: 'escape',
    label: 'Close Contact Row Actions',
    allowInInput: true,
    enabled: menuOpen,
  });

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const menuItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    padding: '7px 10px',
    border: 'none',
    background: 'transparent',
    color: 'var(--color-text-secondary, #374151)',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 500,
    textAlign: 'left',
    borderRadius: '6px',
    transition: 'background-color 0.15s ease',
  };

  return (
    <div
      ref={containerRef}
      data-actions-open={menuOpen ? 'true' : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: menuOpen ? 1050 : undefined,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        style={{
          backgroundColor: menuOpen ? 'var(--color-surface-subtle, #f1f5f9)' : 'var(--color-surface-secondary, #ffffff)',
          border: '1px solid var(--color-border, #e2e8f0)',
          cursor: 'pointer',
          color: menuOpen ? 'var(--color-primary, #2563eb)' : 'var(--color-text-secondary, #475569)',
          padding: '0.35rem',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
          transition: 'all 0.15s ease',
        }}
        title="More Actions"
        aria-label="More Actions"
      >
        <MoreVerticalIcon size={15} />
      </button>

      {menuOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: openUpwards ? undefined : 'calc(100% + 4px)',
            bottom: openUpwards ? 'calc(100% + 4px)' : undefined,
            minWidth: '175px',
            backgroundColor: 'var(--color-surface, #ffffff)',
            border: '1px solid var(--color-border, #e2e8f0)',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
            zIndex: 9999,
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setMenuOpen(false);
              onView(row);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle, #f1f5f9)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <ViewIcon width="14" height="14" />
            <span>View Details</span>
          </button>
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setMenuOpen(false);
              onEdit(row);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle, #f1f5f9)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <EditIcon size={14} color="#7c3aed" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setMenuOpen(false);
              onOpenPortalLogin(row);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle, #f1f5f9)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <LockIcon size={14} color="#2563eb" />
            <span>Setup Portal Login</span>
          </button>
          <button
            type="button"
            style={{
              ...menuItemStyle,
              color: 'var(--color-danger, #dc2626)',
            }}
            onClick={() => {
              setMenuOpen(false);
              onDelete(row.id);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <DeleteIcon size={14} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};
