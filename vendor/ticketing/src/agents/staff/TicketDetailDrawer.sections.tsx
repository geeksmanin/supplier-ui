import React from 'react';
import {
  Clock,
  AlertCircle,
  Share2,
  Lock,
  Phone,
  MessageCircle,
  Mail,
  Building2,
  ExternalLink,
  Send,
  CheckCircle2,
  Tag,
  Briefcase,
} from 'lucide-react';
import { TicketBusinessInfo } from './TicketDetailDrawer.types';
import { drawerStyles as styles, STATUS_OPTIONS, PRIORITY_OPTIONS } from './TicketDetailDrawer.styles';
import { StaffTicketItem } from '../hooks/useStaffTicketing';
import { SlaBadgeInfo } from './useTicketDetailDrawer';

export interface TicketDetailSectionsProps {
  ticket: StaffTicketItem;
  businessInfo?: TicketBusinessInfo;
  internalNoteText: string;
  setInternalNoteText: (val: string) => void;
  isSubmittingNote: boolean;
  activeLevel: string;
  currentStatus: string;
  currentPriority: string;
  currentVisitRequired: boolean;
  handleStatusClick: (status: string) => void;
  handlePriorityClick: (priority: string) => void;
  handleVisitRequiredToggle: (visitRequired: boolean) => void;
  handleLevelClick: (level: string) => void;
  handleNoteSubmit: (e: React.FormEvent) => void;
  createdDateStr: string;
  slaBadge: SlaBadgeInfo;
  callerName: string;
  callerPhone: string;
  callerEmail: string;
  callerDesignation: string;
  callerDept: string;
  orgName: string;
  orgGstin: string;
  branchCode: string;
  callerInitials: string;
  onTransferClick?: () => void;
  onNavigateToEntity?: (referenceType: string, referenceId: string) => void;
  onViewBusinessProfile?: (ownerId: string) => void;
}

export const TicketDetailSections: React.FC<TicketDetailSectionsProps> = ({
  ticket,
  businessInfo,
  internalNoteText,
  setInternalNoteText,
  isSubmittingNote,
  activeLevel,
  currentStatus,
  currentPriority,
  currentVisitRequired,
  handleStatusClick,
  handlePriorityClick,
  handleVisitRequiredToggle,
  handleLevelClick,
  handleNoteSubmit,
  createdDateStr,
  slaBadge,
  callerName,
  callerPhone,
  callerEmail,
  callerDesignation,
  callerDept,
  orgName,
  orgGstin,
  branchCode,
  callerInitials,
  onTransferClick,
  onNavigateToEntity,
  onViewBusinessProfile,
}) => {
  const slaIcon =
    slaBadge.statusKind === 'met' ? (
      <CheckCircle2 size={13} />
    ) : slaBadge.statusKind === 'breached' ? (
      <AlertCircle size={13} />
    ) : (
      <Clock size={13} />
    );

  return (
    <div style={styles.scrollContent}>
      {/* SECTION 1: Ticket Lifecycle & Resolution */}
      <div style={styles.sectionCard}>
        <div style={styles.sectionTitle}>
          <span>Ticket Lifecycle & Resolution</span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '12px', backgroundColor: slaBadge.bg, color: slaBadge.color, fontSize: '0.72rem', fontWeight: 700 }}>
            {slaIcon}
            <span>{slaBadge.label}</span>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8', padding: '2px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
              {ticket.ticket_number && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(ticket.ticket_number)) ? `#${ticket.ticket_number}` : 'Support Ticket'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{createdDateStr}</span>
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>
            {ticket.title || 'Support Request'}
          </div>
          {ticket.description && (
            <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '4px', lineHeight: 1.4 }}>
              {ticket.description}
            </div>
          )}
        </div>

        <div style={styles.metaItem}>
          <span style={styles.metaLabel}>STATUS</span>
          <div style={styles.pillGroup}>
            {STATUS_OPTIONS.map((st) => {
              const isActive = currentStatus === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleStatusClick(st.id)}
                  style={{ ...styles.pillBtn, backgroundColor: isActive ? st.activeBg : st.bg, borderColor: isActive ? st.activeBg : '#CBD5E1', color: isActive ? '#FFFFFF' : st.color, transform: isActive ? 'scale(1.02)' : 'none', boxShadow: isActive ? '0 2px 4px rgba(0,0,0,0.1)' : 'none' }}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={styles.metaItem}>
          <span style={styles.metaLabel}>PRIORITY</span>
          <div style={styles.pillGroup}>
            {PRIORITY_OPTIONS.map((pr) => {
              const isActive = currentPriority === pr.id;
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => handlePriorityClick(pr.id)}
                  style={{ ...styles.pillBtn, backgroundColor: isActive ? pr.activeBg : pr.bg, borderColor: isActive ? pr.activeBg : '#CBD5E1', color: isActive ? '#FFFFFF' : pr.color, transform: isActive ? 'scale(1.02)' : 'none' }}
                >
                  {pr.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={styles.metaItem}>
          <span style={styles.metaLabel}>PHYSICAL VISIT REQUIRED</span>
          <div style={styles.pillGroup}>
            <button
              type="button"
              data-testid="drawer-visit-required-no"
              aria-pressed={!currentVisitRequired}
              onClick={() => handleVisitRequiredToggle(false)}
              style={{
                ...styles.pillBtn,
                backgroundColor: !currentVisitRequired ? '#334155' : '#F8FAFC',
                borderColor: !currentVisitRequired ? '#334155' : '#CBD5E1',
                color: !currentVisitRequired ? '#FFFFFF' : '#475569',
                transform: !currentVisitRequired ? 'scale(1.02)' : 'none',
              }}
            >
              No (Remote)
            </button>
            <button
              type="button"
              data-testid="drawer-visit-required-yes"
              aria-pressed={currentVisitRequired}
              onClick={() => handleVisitRequiredToggle(true)}
              style={{
                ...styles.pillBtn,
                backgroundColor: currentVisitRequired ? '#0284C7' : '#F0F9FF',
                borderColor: currentVisitRequired ? '#0284C7' : '#BAE6FD',
                color: currentVisitRequired ? '#FFFFFF' : '#0369A1',
                transform: currentVisitRequired ? 'scale(1.02)' : 'none',
              }}
            >
              🏠 Yes, Visit Required
            </button>
          </div>
        </div>

        <div style={styles.metaItem}>
          <span style={styles.metaLabel}>SUPPORT LEVEL ESCALATION</span>
          <div style={styles.pillGroup}>
            {['L1', 'L2', 'L3'].map((lvl) => {
              const isActive = activeLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleLevelClick(lvl)}
                  style={{ ...styles.pillBtn, backgroundColor: isActive ? '#008069' : '#F0FDF4', borderColor: isActive ? '#008069' : '#DCFCE7', color: isActive ? '#FFFFFF' : '#008069', fontWeight: 700 }}
                >
                  {lvl} {lvl === 'L1' ? '(Frontline)' : lvl === 'L2' ? '(Specialist)' : '(Escalated)'}
                </button>
              );
            })}
          </div>
        </div>

        {ticket.category && (
          <div style={styles.metaItem}>
            <span style={styles.metaLabel}>CATEGORY</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={14} color="#64748B" />
              <span style={styles.metaValue}>{ticket.category}</span>
            </div>
          </div>
        )}

        <div style={styles.rowFlex}>
          <div style={styles.metaItem}>
            <span style={styles.metaLabel}>ASSIGNED AGENT</span>
            <span style={styles.metaValue}>{ticket.assigned_to_name || 'Unassigned'}</span>
          </div>
          {onTransferClick && (
            <button type="button" onClick={onTransferClick} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', backgroundColor: '#F3E8FF', border: '1px solid #E9D5FF', color: '#7E22CE', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
              <Share2 size={13} />
              <span>Transfer</span>
            </button>
          )}
        </div>

        {ticket.channel && ticket.channel !== 'whatsapp' && (
          <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={16} color="#475569" />
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 600 }}>LINKED ENTITY</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>{ticket.channel}</div>
              </div>
            </div>
            {onNavigateToEntity && (
              <button type="button" onClick={() => onNavigateToEntity('entity', ticket.channel || '')} style={{ background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer', padding: '4px' }}>
                <ExternalLink size={16} />
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleNoteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={13} color="#92400E" />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400E' }}>INTERNAL STAFF NOTE (PRIVATE)</span>
          </div>
          <textarea style={styles.noteInputArea} placeholder="Write private internal note for support team..." value={internalNoteText} onChange={(e) => setInternalNoteText(e.target.value)} />
          <button
            type="submit"
            disabled={!internalNoteText.trim() || isSubmittingNote}
            style={{ alignSelf: 'flex-end', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '6px', backgroundColor: '#D97706', color: '#FFFFFF', border: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: internalNoteText.trim() ? 'pointer' : 'not-allowed', opacity: internalNoteText.trim() ? 1 : 0.6 }}
          >
            <Send size={12} />
            <span>{isSubmittingNote ? 'Posting...' : 'Post Internal Note'}</span>
          </button>
        </form>
      </div>

      {/* SECTION 2: Caller & Business Profile Overview */}
      <div style={styles.sectionCard}>
        <div style={styles.sectionTitle}>
          <span>Caller & Business Profile</span>
          {businessInfo?.id && onViewBusinessProfile && (
            <button type="button" onClick={() => onViewBusinessProfile(businessInfo.id!)} style={{ background: 'none', border: 'none', color: '#008069', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View Profile</span>
              <ExternalLink size={12} />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#DCFCE7', color: '#15803D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.95rem', flexShrink: 0 }}>
            {callerInitials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A' }}>{callerName}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{callerDesignation} {callerDept ? `• ${callerDept}` : ''}</div>
          </div>
        </div>

        <div style={styles.quickContactRow}>
          {callerPhone ? (
            <a href={`tel:${callerPhone}`} style={{ ...styles.contactActionBtn, backgroundColor: '#EFF6FF', color: '#2563EB', border: '1px solid #DBEAFE' }} title="Call Caller">
              <Phone size={14} /><span>Call</span>
            </a>
          ) : (
            <span style={{ ...styles.contactActionBtn, backgroundColor: '#F1F5F9', color: '#94A3B8', border: '1px solid #E2E8F0', cursor: 'not-allowed' }}>
              <Phone size={14} /><span>No Phone</span>
            </span>
          )}
          {callerPhone ? (
            <a href={`https://wa.me/${callerPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ ...styles.contactActionBtn, backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #DCFCE7' }} title="Message on WhatsApp">
              <MessageCircle size={14} /><span>WhatsApp</span>
            </a>
          ) : null}
          {callerEmail ? (
            <a href={`mailto:${callerEmail}`} style={{ ...styles.contactActionBtn, backgroundColor: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0' }} title="Send Email">
              <Mail size={14} /><span>Email</span>
            </a>
          ) : null}
        </div>

        <div style={{ marginTop: '6px', padding: '12px', borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 size={16} color="#008069" />
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1E293B' }}>{orgName}</div>
          </div>
          {orgGstin && (
            <div style={styles.rowFlex}>
              <span style={styles.metaLabel}>GSTIN</span>
              <span style={{ fontSize: '0.82rem', fontFamily: 'monospace', fontWeight: 600, color: '#334155' }}>{orgGstin}</span>
            </div>
          )}
          {branchCode && (
            <div style={styles.rowFlex}>
              <span style={styles.metaLabel}>PRIMARY BRANCH</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>[{branchCode.toUpperCase()}]</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
