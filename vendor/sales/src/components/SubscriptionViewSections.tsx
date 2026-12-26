import React from 'react';
import { Layers, FileText, Users, User, UserCheck, Building2, ExternalLink, ArrowRight, ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { Button, Contacts3DIcon } from '@geeksman/core-ui';
import { subViewStyles } from './SubscriptionView.styles';

export const SubscriptionViewLoadingState: React.FC<{ isDesktop: boolean }> = ({ isDesktop }) => (
  <div style={{ padding: isDesktop ? '1.5rem 2rem' : '1rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
      <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
      <div style={{ width: '220px', height: '26px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
    </div>
  </div>
);

export const SubscriptionViewErrorState: React.FC<{
  error: string | null;
  onBack: () => void;
  onRetry: () => void;
}> = ({ error, onBack, onRetry }) => (
  <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
    <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
      <AlertCircle size={28} style={{ color: '#ef4444' }} />
    </div>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem 0' }}>
      {error || 'Subscription Not Found'}
    </h2>
    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
      <Button variant="secondary" onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ArrowLeft size={16} />
        <span>Back to Subscriptions</span>
      </Button>
      <Button variant="primary" onClick={onRetry} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <RefreshCw size={16} />
        <span>Retry</span>
      </Button>
    </div>
  </div>
);

export const SubscriptionProvisioningNotesCard: React.FC<{
  notes: string;
  isMobile?: boolean;
}> = ({ notes, isMobile = false }) => {
  if (!notes) return null;
  return (
    <div style={isMobile ? subViewStyles.cardMobile : subViewStyles.cardDesktop}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', ...(isMobile ? subViewStyles.sectionLabelMobile : subViewStyles.sectionLabelDesktop) }}>
        {!isMobile && <FileText size={15} style={{ color: '#2563eb' }} />}
        <span>Provisioning Notes</span>
      </div>
      <p style={isMobile ? subViewStyles.notesTextMobile : subViewStyles.notesTextDesktop}>{notes}</p>
    </div>
  );
};

export const SubscriptionResourcesCard: React.FC<{
  resources: any[];
  isMobile?: boolean;
}> = ({ resources, isMobile = false }) => {
  if (!resources || resources.length === 0) return null;
  return (
    <div style={isMobile ? subViewStyles.cardMobile : subViewStyles.cardDesktop}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: isMobile ? '0.78rem' : '0.85rem', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>
        <Layers size={isMobile ? 16 : 18} style={{ color: '#2563eb' }} />
        <span>{isMobile ? 'Seat Quota & Headroom' : 'Seat Quota Allocations & License Headroom'}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '0.5rem' : '0.65rem' }}>
        {resources.map((res: any, idx: number) => (
          <div key={res.id || res.resource_code || idx} style={isMobile ? subViewStyles.resourceRowMobile : subViewStyles.resourceRowDesktop}>
            <span style={{ fontWeight: 800, color: '#0f172a', fontSize: isMobile ? '0.78rem' : '0.875rem' }}>
              {res.display_name || res.resource_code || 'Resource Quota'}
            </span>
            <div style={{ display: 'flex', gap: isMobile ? '0.6rem' : '1.5rem', fontSize: isMobile ? '0.72rem' : '0.82rem' }}>
              <div>
                <span style={{ color: '#64748b' }}>{isMobile ? 'Inc: ' : 'Included: '}</span>
                <strong style={{ color: '#0f172a' }}>{res.included_qty ?? res.included_quantity ?? 0}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>{isMobile ? 'Head: ' : 'Purchased Headroom: '}</span>
                <strong style={{ color: '#0f172a' }}>{res.purchased_headroom ?? 0}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>{isMobile ? 'Act: ' : 'Active Quantity: '}</span>
                <strong style={{ color: '#2563eb' }}>{res.active_qty ?? res.active_quantity ?? 0}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SubscriptionCustomerCard: React.FC<{
  customerId?: string;
  customerName: string;
  matchedOrg: any;
  onNavigate?: (path: string) => void;
  isMobile?: boolean;
}> = ({ customerId, customerName, matchedOrg, onNavigate, isMobile = false }) => (
  <div style={isMobile ? subViewStyles.cardMobile : subViewStyles.cardDesktop}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
      <div style={isMobile ? subViewStyles.sectionLabelMobile : { ...subViewStyles.sectionLabelDesktop, marginBottom: 0 }}>
        Customer Details & Billing Entity
      </div>
      {customerId && onNavigate && (
        <Button
          onClick={() => onNavigate(`/contacts-organisations/${customerId}/360`)}
          variant="secondary"
          style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.3rem 0.75rem', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <span>Customer 360</span>
          <ExternalLink size={12} />
        </Button>
      )}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Contacts3DIcon size={isMobile ? 32 : 38} style={{ flexShrink: 0 }} />
      <div>
        <div
          onClick={() => { if (customerId && onNavigate) onNavigate(`/contacts-organisations/${customerId}/360`); }}
          style={{ fontSize: isMobile ? '0.95rem' : '1.05rem', fontWeight: 800, color: '#2563eb', cursor: onNavigate ? 'pointer' : 'default', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
        >
          <span>{customerName}</span>
          {onNavigate && <ArrowRight size={14} />}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: isMobile ? '0.75rem' : '1.5rem', marginTop: '4px', fontSize: '0.78rem', color: '#64748b' }}>
          {matchedOrg?.gstin && <div>GSTIN: <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>{matchedOrg.gstin}</strong></div>}
          {matchedOrg?.phone && <div>Phone: <strong style={{ color: '#0f172a' }}>{matchedOrg.phone}</strong></div>}
          {matchedOrg?.email && <div>Email: <strong style={{ color: '#0f172a' }}>{matchedOrg.email}</strong></div>}
        </div>
      </div>
    </div>
  </div>
);

export const SubscriptionSupportCard: React.FC<{
  teamName: string;
  staffName: string;
  salesPersonName: string;
  competitorName: string;
  competitorTargetId?: string;
  onNavigate?: (path: string) => void;
  isMobile?: boolean;
}> = ({ teamName, staffName, salesPersonName, competitorName, competitorTargetId, onNavigate, isMobile = false }) => (
  <div style={isMobile ? subViewStyles.cardMobile : subViewStyles.cardDesktop}>
    <div style={isMobile ? subViewStyles.sectionLabelMobile : { ...subViewStyles.sectionLabelDesktop, marginBottom: '12px' }}>
      Support Assignment & Market Information
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: isMobile ? '0.85rem' : '1.25rem' }}>
      <div>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
          <Users size={13} /> Assigned Team
        </span>
        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>{teamName}</span>
      </div>
      <div>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
          <UserCheck size={13} /> Assigned Teammate
        </span>
        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>{staffName}</span>
      </div>
      <div>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
          <User size={13} /> Sales Person
        </span>
        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>{salesPersonName}</span>
      </div>
      <div>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
          <Building2 size={13} /> Competitor
        </span>
        {competitorTargetId && onNavigate ? (
          <div
            onClick={() => onNavigate(`/contacts-organisations/${competitorTargetId}/360`)}
            style={{ fontSize: '0.88rem', fontWeight: 800, color: '#2563eb', cursor: 'pointer', marginTop: '2px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <Contacts3DIcon size={16} />
            <span>{competitorName}</span>
          </div>
        ) : (
          <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#475569', marginTop: '2px', display: 'block' }}>{competitorName}</span>
        )}
      </div>
    </div>
  </div>
);
