import React from 'react';
import { Select, SelectOption } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';
import { subFormStyles as s } from './SubscriptionForm.styles';

interface SubscriptionFormAdvancedSectionProps {
  variant: 'desktop' | 'mobile';
  advancedOpen: boolean;
  setAdvancedOpen: (fn: (prev: boolean) => boolean) => void;
  subscriptionName: string;
  setSubscriptionName: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  brandOptions: SelectOption[];
  group: string;
  setGroup: (v: string) => void;
  salesPersonOptions: SelectOption[];
  salesPersonConfig: any;
  salesPersonId: string;
  setSalesPersonId: (v: string) => void;
  onRefreshSalesPerson?: () => void;
  loadingSalesPerson?: boolean;
  competitorId: string;
  setCompetitorId: (v: string) => void;
  competitor: string;
  setCompetitor: (v: string) => void;
  serviceProvider: string;
  setServiceProvider: (v: string) => void;
  teams: any[];
  assignedTeamId: string;
  setAssignedTeamId: (v: string) => void;
  assignedTeam: string;
  onRefreshTeams?: () => void;
  loadingTeams?: boolean;
  staffList: any[];
  assignedStaffId: string;
  setAssignedStaffId: (v: string) => void;
  onRefreshStaff?: () => void;
  loadingStaff?: boolean;
  remarks: string;
  setRemarks: (v: string) => void;
}

export const SubscriptionFormAdvancedSection: React.FC<SubscriptionFormAdvancedSectionProps> = ({
  variant,
  advancedOpen,
  setAdvancedOpen,
  subscriptionName,
  setSubscriptionName,
  brand,
  setBrand,
  brandOptions,
  group,
  setGroup,
  salesPersonOptions,
  salesPersonConfig,
  salesPersonId,
  setSalesPersonId,
  onRefreshSalesPerson,
  loadingSalesPerson,
  competitorId,
  setCompetitorId,
  competitor,
  setCompetitor,
  serviceProvider,
  setServiceProvider,
  teams,
  assignedTeamId,
  setAssignedTeamId,
  assignedTeam,
  onRefreshTeams,
  loadingTeams,
  staffList,
  assignedStaffId,
  setAssignedStaffId,
  onRefreshStaff,
  loadingStaff,
  remarks,
  setRemarks,
}) => {
  const isFilled = Boolean(brand || group || competitor || serviceProvider || assignedTeam || subscriptionName || remarks);
  const gridCols = variant === 'desktop' ? 'repeat(3, 1fr)' : '1fr';

  return (
    <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '0.5rem' }}>
      <button
        type="button"
        onClick={() => setAdvancedOpen(prev => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '0.75rem',
          fontWeight: 700,
          color: '#475569',
          padding: '0.15rem 0',
        }}
      >
        {advancedOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        Advanced Details
        {!advancedOpen && isFilled && (
          <span style={{ fontSize: '0.62rem', backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>
            Filled
          </span>
        )}
      </button>

      {advancedOpen && (
        <div style={{ marginTop: '0.65rem', display: 'grid', gridTemplateColumns: gridCols, gap: '0.75rem' }}>
          <div>
            <label style={s.label}>Subscription Name / Label</label>
            <input type="text" value={subscriptionName} onChange={e => setSubscriptionName(e.target.value)} placeholder="e.g. Enterprise Tier 2026" style={s.input} />
          </div>

          <div>
            <label style={s.label}>Brand / Agency</label>
            <Select options={brandOptions} value={brand} onChange={(val) => setBrand(Array.isArray(val) ? val[0] : val)} style={{ height: '34px', fontSize: '0.82rem' }} />
          </div>

          <div>
            <label style={s.label}>Group</label>
            <input type="text" value={group} onChange={e => setGroup(e.target.value)} placeholder="e.g. Accounts & ERP" style={s.input} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={s.label}>Sales Person</label>
              {onRefreshSalesPerson && (
                <button type="button" onClick={onRefreshSalesPerson} disabled={loadingSalesPerson} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}>
                  <RefreshCw size={10} style={{ animation: loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} />
                  Refresh
                </button>
              )}
            </div>
            <Select
              options={salesPersonOptions}
              async={salesPersonConfig}
              value={salesPersonId}
              onChange={val => setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
              placeholder="Search sales person..."
              clearable
            />
          </div>

          <div>
            <label style={s.label}>Competitor</label>
            <OrganisationSelect
              value={competitorId}
              onChange={(val, org) => {
                const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
                setCompetitorId(idStr);
                if (org && !Array.isArray(org)) setCompetitor(org.name || '');
                else if (!idStr) setCompetitor('');
              }}
              baseFilter={{ organisationType: 'COMPETITOR' }}
              placeholder="Search competitor organisation..."
              variant="form"
              clearable
            />
          </div>

          <div>
            <label style={s.label}>Service Provider Org</label>
            <input type="text" value={serviceProvider} onChange={e => setServiceProvider(e.target.value)} placeholder="Partner / Provider Name" style={s.input} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={s.label}>Assigned HR Team</label>
              {onRefreshTeams && (
                <button type="button" onClick={onRefreshTeams} disabled={loadingTeams} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}>
                  <RefreshCw size={10} style={{ animation: loadingTeams ? 'spin 1s linear infinite' : 'none' }} />
                  Refresh
                </button>
              )}
            </div>
            <Select
              options={(teams || []).map((t: any) => ({ label: t.name || t.team_name || `Team ${t.id}`, value: String(t.id) }))}
              value={assignedTeamId}
              onChange={val => setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
              placeholder="Select HR Team..."
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={s.label}>Teammate</label>
              {onRefreshStaff && (
                <button type="button" onClick={onRefreshStaff} disabled={loadingStaff} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}>
                  <RefreshCw size={10} style={{ animation: loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
                  Refresh
                </button>
              )}
            </div>
            <Select
              options={(staffList || []).map((st: any) => ({
                label: `${st.display_name || `${st.first_name || ''} ${st.last_name || ''}`.trim() || st.name || `Teammate #${st.id}`}${st.team_name ? ` (${st.team_name})` : ''}`,
                value: String(st.id || st.contact_id),
              }))}
              value={assignedStaffId}
              onChange={val => setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
              placeholder="Select Teammate..."
            />
          </div>

          <div style={{ gridColumn: variant === 'desktop' ? '1 / -1' : undefined }}>
            <label style={s.label}>Provisioning Notes</label>
            <input type="text" value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Contract refs, SLA notes..." style={s.input} />
          </div>
        </div>
      )}
    </div>
  );
};
