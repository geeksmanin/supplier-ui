import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Zap, History, Eye, Edit3 } from 'lucide-react';
import { Quotation } from './QuotationList';
import { isQuotationConvertible } from '../utils/quotationStatus';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export interface QuotationRowActionsProps {
  row: Quotation;
  onConvert?: (row: Quotation) => void;
  onViewVersions: (quotationNumber: string) => void;
  onView: (id: string | number) => void;
  onEdit: (id: string | number) => void;
}

export const QuotationRowActions: React.FC<QuotationRowActionsProps> = ({
  row,
  onConvert,
  onViewVersions,
  onView,
  onEdit,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useShortcutScope('dropdown:quotation-actions', isOpen);
  useShortcutAction('dropdown.quotation_actions.close', () => setIsOpen(false), {
    scope: 'dropdown:quotation-actions',
    defaultShortcut: 'escape',
    label: 'Close Quotation Actions',
    allowInInput: true,
    enabled: isOpen,
  });

  // Close on outside click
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

  const convertible = onConvert && isQuotationConvertible(row.status);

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
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f8fafc';
          e.currentTarget.style.borderColor = '#94a3b8';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }
        }}
        title="Quotation Actions"
        aria-label="Quotation Actions"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 4px)',
            width: '180px',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            zIndex: 9999,
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {convertible && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onConvert(row);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 10px',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#1d4ed8',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.1s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#eff6ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Zap size={14} color="#2563eb" />
              <span>Convert to Order</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onViewVersions(row.quotation_number);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '8px 10px',
              fontSize: '0.8rem',
              fontWeight: 500,
              color: '#334155',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <History size={14} color="#64748b" />
            <span>Version History</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onView(row.id);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '8px 10px',
              fontSize: '0.8rem',
              fontWeight: 500,
              color: '#334155',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Eye size={14} color="#64748b" />
            <span>View Quotation</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onEdit(row.id);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              padding: '8px 10px',
              fontSize: '0.8rem',
              fontWeight: 500,
              color: '#334155',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Edit3 size={14} color="#64748b" />
            <span>Edit Quotation</span>
          </button>
        </div>
      )}
    </div>
  );
};
