import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Eye, Edit3, CheckCircle, XCircle } from 'lucide-react';
import { PurchaseInvoice } from '../../hooks/usePurchaseInvoices';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface PurchaseInvoiceRowActionsProps {
  row: PurchaseInvoice;
  onView: (id: number | string) => void;
  onEdit: (id: number | string) => void;
  onApprove: (id: number | string) => void;
  onCancel: (id: number | string) => void;
}

export const PurchaseInvoiceRowActions: React.FC<PurchaseInvoiceRowActionsProps> = ({
  row,
  onView,
  onEdit,
  onApprove,
  onCancel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useShortcutScope('dropdown:purchase-invoice-actions', isOpen);
  useShortcutAction('dropdown.pi_actions.close', () => setIsOpen(false), {
    scope: 'dropdown:purchase-invoice-actions',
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

  const isDraft = row.commercial_status === 'DRAFT' || row.status === 'NEW';
  const isCancelled = row.commercial_status === 'CANCELLED' || row.status === 'CANCELLED';

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', display: 'inline-block' }}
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
          border: '1px solid #cbd5e1',
          backgroundColor: isOpen ? '#f1f5f9' : '#ffffff',
          color: isOpen ? '#1d4ed8' : '#475569',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          outline: 'none',
        }}
        title="Actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 4px)',
            minWidth: '180px',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
            padding: '4px',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onView(row.id);
            }}
            style={actionItemStyle}
          >
            <Eye size={14} color="#2563eb" />
            <span>View Details</span>
          </button>

          {isDraft && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onEdit(row.id);
              }}
              style={actionItemStyle}
            >
              <Edit3 size={14} color="#0d9488" />
              <span>Edit Invoice</span>
            </button>
          )}

          {isDraft && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onApprove(row.id);
              }}
              style={actionItemStyle}
            >
              <CheckCircle size={14} color="#16a34a" />
              <span>Approve Invoice</span>
            </button>
          )}

          {!isCancelled && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onCancel(row.id);
              }}
              style={{ ...actionItemStyle, color: '#dc2626' }}
            >
              <XCircle size={14} color="#dc2626" />
              <span>Cancel Invoice</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const actionItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '8px 10px',
  border: 'none',
  borderRadius: '6px',
  backgroundColor: 'transparent',
  fontSize: '0.825rem',
  fontWeight: 500,
  color: '#334155',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'background-color 0.1s ease',
};
