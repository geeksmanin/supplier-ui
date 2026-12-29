import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, FileText, Layers, Scale } from 'lucide-react';
import type { PartyBalanceResponse } from './partyLedger.types';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface PartyLedgerRowActionsProps {
  row: PartyBalanceResponse;
  onOpenStatement: (id: string) => void;
  onOpenNewEntry: (id: string) => void;
  onOpenOpeningBalance: (id: string) => void;
}

export const PartyLedgerRowActions: React.FC<PartyLedgerRowActionsProps> = ({
  row,
  onOpenStatement,
  onOpenNewEntry,
  onOpenOpeningBalance,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const td = containerRef.current.closest('td');
    const tr = containerRef.current.closest('tr');
    if (isOpen) {
      if (td) td.style.zIndex = '1000';
      if (tr) tr.style.zIndex = '1000';
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpwards(spaceBelow < 160 && rect.top > 160);
    } else {
      if (td) td.style.zIndex = '';
      if (tr) tr.style.zIndex = '';
      setOpenUpwards(false);
    }
    return () => {
      if (td) td.style.zIndex = '';
      if (tr) tr.style.zIndex = '';
    };
  }, [isOpen]);

  useShortcutScope('dropdown:party-ledger-actions', isOpen);
  useShortcutAction('dropdown.party_ledger_actions.close', () => setIsOpen(false), {
    scope: 'dropdown:party-ledger-actions',
    defaultShortcut: 'escape',
    label: 'Close Row Actions',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const menuItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    padding: '8px 12px',
    fontSize: '0.82rem',
    color: 'var(--color-text-secondary)',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background-color 0.15s ease',
  };

  return (
    <div
      ref={containerRef}
      data-actions-open={isOpen ? 'true' : undefined}
      style={{ position: 'relative', display: 'inline-block', zIndex: isOpen ? 1050 : undefined }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          border: '1px solid var(--color-border)',
          backgroundColor: isOpen ? 'var(--color-surface-subtle)' : 'var(--color-surface)',
          color: isOpen ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          outline: 'none',
        }}
        title="Actions"
        aria-label="Party ledger actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: openUpwards ? undefined : 'calc(100% + 4px)',
            bottom: openUpwards ? 'calc(100% + 4px)' : undefined,
            minWidth: '175px',
            backgroundColor: 'var(--color-surface)',
            borderRadius: '10px',
            border: '1px solid var(--color-border)',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
            padding: '4px',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setIsOpen(false);
              onOpenStatement(row.organisation_id);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <FileText size={14} color="var(--color-primary)" />
            <span>View Statement</span>
          </button>
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setIsOpen(false);
              onOpenNewEntry(row.organisation_id);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Layers size={14} color="var(--color-success)" />
            <span>Record Entry</span>
          </button>
          <button
            type="button"
            style={menuItemStyle}
            onClick={() => {
              setIsOpen(false);
              onOpenOpeningBalance(row.organisation_id);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Scale size={14} color="var(--color-warning)" />
            <span>Opening Balance</span>
          </button>
        </div>
      )}
    </div>
  );
};
