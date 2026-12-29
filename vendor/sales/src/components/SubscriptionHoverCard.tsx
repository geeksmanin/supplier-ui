import React from 'react';
import { createPortal } from 'react-dom';
import { Award, Eye, Edit2, RefreshCw, UserCheck, Ban, Trash2, Key, Building2, Calendar, Users, User } from 'lucide-react';

interface SubscriptionPopoversProps {
  hoveredSub: { row: any; rect: DOMRect } | null;
  menuAnchor: { row: any; rect: DOMRect } | null;
  setMenuAnchor: (v: any) => void;
  organisations: any[];
  teams?: any[];
  staffList?: any[];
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

export const SubscriptionHoverCard: React.FC<SubscriptionPopoversProps> = ({
  hoveredSub, menuAnchor, setMenuAnchor, organisations, teams = [], staffList = [],
  formatSubscriptionProductName, getStatusStyle, getDaysLeft, formatDate,
  onNavigate, handleView, handleRenew, handleAssign, handleCancel, handleDelete,
}) => {
  if (!hoveredSub || typeof document === 'undefined') return null;
  return createPortal(
        <div
          style={{
            position: 'fixed',
            top: Math.min(hoveredSub.rect.bottom + 6, window.innerHeight - 300),
            left: Math.min(hoveredSub.rect.left, (typeof document !== 'undefined' ? document.documentElement.clientWidth : 1200) - 350),
            zIndex: 99999,
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.08)',
            padding: '14px 16px',
            width: '330px',
            pointerEvents: 'none',
            fontFamily: '"Outfit", "Inter", sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* Header with Title & Status */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>
              <Award size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
              <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {formatSubscriptionProductName(hoveredSub.row.subscription_name, hoveredSub.row)}
              </span>
            </div>
            <span style={{
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '0.7rem',
              fontWeight: 800,
              ...getStatusStyle(hoveredSub.row.status)
            }}>
              {hoveredSub.row.status}
            </span>
          </div>

          {/* Key-Value Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
            {/* License Number */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Key size={12} /> License:
              </span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b' }}>
                {hoveredSub.row.license_number || '-'}
              </span>
            </div>

            {/* Customer / Org */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Building2 size={12} /> Customer:
              </span>
              <span style={{ fontWeight: 600, color: '#2563eb', maxWidth: '190px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {hoveredSub.row.customer_name || hoveredSub.row.organisation_name || organisations?.find((o: any) => String(o.id) === String(hoveredSub.row.customer_id))?.name || hoveredSub.row.customer_id || '-'}
              </span>
            </div>

            {/* Validity Period */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={12} /> Validity:
              </span>
              <span style={{ color: '#334155', fontWeight: 600 }}>
                {formatDate(hoveredSub.row.start_date)} – {formatDate(hoveredSub.row.end_date)}
              </span>
            </div>

            {/* Days Remaining */}
            {hoveredSub.row.end_date && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Expires:</span>
                <span style={{
                  fontWeight: 700,
                  color: (getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 0 ? '#dc2626' : (getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 30 ? '#ca8a04' : '#16a34a'
                }}>
                  {(getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 0
                    ? 'Expired'
                    : `${getDaysLeft(hoveredSub.row.end_date)} days remaining`}
                </span>
              </div>
            )}

            {/* Assigned Team */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Users size={12} /> Team:
              </span>
              <span style={{ fontWeight: 600, color: hoveredSub.row.assigned_team_id ? '#4338ca' : '#94a3b8' }}>
                {hoveredSub.row.assigned_team_name || teams?.find((t: any) => String(t.id) === String(hoveredSub.row.assigned_team_id))?.name || (hoveredSub.row.assigned_team_id ? 'Assigned' : 'Unassigned')}
              </span>
            </div>

            {/* Assigned Teammate */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <User size={12} /> Teammate:
              </span>
              <span style={{ fontWeight: 600, color: hoveredSub.row.assigned_staff_id ? '#0369a1' : '#94a3b8' }}>
                {hoveredSub.row.assigned_staff_name || staffList?.find((s: any) => String(s.id) === String(hoveredSub.row.assigned_staff_id) || String(s.contact_id) === String(hoveredSub.row.assigned_staff_id))?.display_name || (hoveredSub.row.assigned_staff_id ? 'Assigned' : 'Unassigned')}
              </span>
            </div>

            {/* Sales Person (if present) */}
            {(hoveredSub.row.sales_person_name || hoveredSub.row.sales_person_id) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Sales Person:</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>
                  {hoveredSub.row.sales_person_name || hoveredSub.row.sales_person_id}
                </span>
              </div>
            )}

            {/* Competitor (if present) */}
            {(hoveredSub.row.competitor_name || hoveredSub.row.competitor_id) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Competitor:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>
                  {hoveredSub.row.competitor_name || organisations?.find((o: any) => String(o.id) === String(hoveredSub.row.competitor_id))?.name || hoveredSub.row.competitor_id}
                </span>
              </div>
            )}
          </div>

          {/* Quick Edit Hint */}
          <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', fontSize: '0.7rem', color: '#94a3b8', textAlign: 'center' }}>
            Click row to view & edit full details
          </div>
        </div>,
        document.body
      );
};
