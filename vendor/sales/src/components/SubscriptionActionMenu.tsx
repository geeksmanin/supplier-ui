import React from 'react';
import { createPortal } from 'react-dom';
import { Award, Eye, Edit2, RefreshCw, UserCheck, Ban, Trash2 } from 'lucide-react';

interface SubscriptionPopoversProps {
  hoveredSub: { row: any; rect: DOMRect } | null;
  menuAnchor: { row: any; rect: DOMRect } | null;
  setMenuAnchor: (v: any) => void;
  organisations: any[];
  formatSubscriptionProductName: (name: string, row: any) => string;
  getStatusStyle: (status: string) => React.CSSProperties;
  getDaysLeft: (d: string) => number | null;
  formatDate: (d: string) => string;
  onNavigate?: (path: string) => void;
  handleView?: (row: any) => void;
  handleRenew?: (row: any) => void;
  handleAssign?: (row: any) => void;
  handleCancel: (id: string) => void;
  handleDelete: (id: string) => void;
}

export const SubscriptionActionMenu: React.FC<SubscriptionPopoversProps> = ({
  hoveredSub, menuAnchor, setMenuAnchor, organisations,
  formatSubscriptionProductName, getStatusStyle, getDaysLeft, formatDate,
  onNavigate, handleView, handleRenew, handleAssign, handleCancel, handleDelete,
}) => {
  if (!menuAnchor || typeof document === 'undefined') return null;
  return (
    <>
      {/* 3-Dots Action Popover Menu */}
      {menuAnchor && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: Math.min(menuAnchor.rect.bottom + 4, window.innerHeight - 260),
            left: Math.max(16, Math.min(menuAnchor.rect.right - 190, (typeof document !== 'undefined' ? document.documentElement.clientWidth : 1200) - 200)),
            zIndex: 99999,
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            padding: '6px',
            minWidth: '185px',
            fontFamily: '"Outfit", "Inter", sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* View Details */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const row = menuAnchor.row;
              setMenuAnchor(null);
              if (handleView) handleView(row);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '8px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#1e293b',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.12s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Eye size={15} style={{ color: '#2563eb' }} />
            <span>View Details</span>
          </button>

          {/* Edit Subscription */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const row = menuAnchor.row;
              setMenuAnchor(null);
              onNavigate?.(`/subscriptions/${row.id}/edit${window.location.search}`);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '8px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#1e293b',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.12s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Edit3 size={15} style={{ color: '#475569' }} />
            <span>Edit Subscription</span>
          </button>

          {/* Renew Subscription */}
          {handleRenew && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleRenew(row);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#1e293b',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <RefreshCw size={15} style={{ color: '#059669' }} />
              <span>Renew License</span>
            </button>
          )}

          {/* Assign Support */}
          {handleAssign && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleAssign(row);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#1e293b',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <UserCheck size={15} style={{ color: '#4f46e5' }} />
              <span>Assign Support</span>
            </button>
          )}

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '4px 0' }} />

          {/* Cancel License */}
          {handleCancel && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleCancel(row.id);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#e11d48',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fff1f2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Ban size={15} style={{ color: '#e11d48' }} />
              <span>Cancel License</span>
            </button>
          )}

          {/* Delete Subscription */}
          {handleDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleDelete(row.id);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#dc2626',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 size={15} style={{ color: '#dc2626' }} />
              <span>Delete</span>
            </button>
          )}
        </div>,
        document.body
      )}
    </>
  );
};
