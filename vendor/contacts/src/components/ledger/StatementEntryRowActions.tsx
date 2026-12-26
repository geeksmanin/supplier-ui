import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Layers, Ban } from 'lucide-react';
import type { PartyStatementRow } from './partyLedger.types';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface StatementEntryRowActionsProps {
  row: PartyStatementRow;
  submitting?: boolean;
  onViewEntries: (voucherId: number) => void;
  onVoidVoucher: (voucherId: number) => void;
}

export const StatementEntryRowActions: React.FC<StatementEntryRowActionsProps> = ({
  row,
  submitting = false,
  onViewEntries,
  onVoidVoucher,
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

  useShortcutScope('dropdown:statement-entry-actions', isOpen);
  useShortcutAction('dropdown.statement_entry_actions.close', () => setIsOpen(false), {
    scope: 'dropdown:statement-entry-actions',
    defaultShortcut: 'escape',
    label: 'Close Statement Row Actions',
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

  const isReversal = row.voucher_type === 'REVERSAL';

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
        aria-label="Voucher entry actions"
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
              onViewEntries(row.voucher_id);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Layers size={14} color="var(--color-primary)" />
            <span>Voucher Entries</span>
          </button>
          {!isReversal && (
            <button
              type="button"
              style={{
                ...menuItemStyle,
                color: submitting ? 'var(--color-text-muted)' : 'var(--color-danger)',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
              disabled={submitting}
              onClick={() => {
                setIsOpen(false);
                onVoidVoucher(row.voucher_id);
              }}
              onMouseEnter={(e) => {
                if (!submitting) e.currentTarget.style.backgroundColor = 'var(--color-danger-bg)';
              }}
              onMouseLeave={(e) => {
                if (!submitting) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Ban size={14} color={submitting ? 'var(--color-text-muted)' : 'var(--color-danger)'} />
              <span>Void Voucher</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
