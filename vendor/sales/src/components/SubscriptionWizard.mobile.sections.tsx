import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { Calendar, Key, RefreshCw, ShieldCheck } from 'lucide-react';
import { wizardStyles } from './SubscriptionWizard.styles';

interface SubscriptionWizardMobileTermAndSummaryProps {
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  handleSetDuration: (months: number) => void;
  licenseNumber: string;
  setLicenseNumber: (v: string) => void;
  handleGenerateLicenseKey: () => void;
  salesPersonOptions: any[];
  salesPersonSearchConfig: any;
  salesPersonId?: string;
  setSalesPersonId?: (v: string) => void;
  onRefreshSalesPerson?: () => void;
  loadingSalesPerson?: boolean;
  competitorId?: string;
  setCompetitorId?: (v: string) => void;
  setCompetitor?: (v: string) => void;
  selectedCompetitorOrg: any;
  teams: any[];
  assignedTeamId?: string;
  setAssignedTeamId?: (v: string) => void;
  onRefreshTeams?: () => void;
  loadingTeams?: boolean;
  staffList: any[];
  assignedStaffId?: string;
  setAssignedStaffId?: (v: string) => void;
  onRefreshStaff?: () => void;
  loadingStaff?: boolean;
  subscriptionName: string;
  taxableTotal: number;
  effectiveGstRate: number;
  gstAmount: number;
  grandTotal: number;
  loading: boolean;
  customerId: string;
  productVariantId: string;
  handleCancel: () => void;
  handleSave: () => void;
}

const mobileSectionStyles = {
  fieldGroup: { marginBottom: '1rem' } as React.CSSProperties,
  refreshBtn: { display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' } as React.CSSProperties,
};

export const SubscriptionWizardMobileTermAndSummary: React.FC<SubscriptionWizardMobileTermAndSummaryProps> = ({
  startDate, setStartDate, endDate, setEndDate, handleSetDuration,
  licenseNumber, setLicenseNumber, handleGenerateLicenseKey,
  salesPersonOptions, salesPersonSearchConfig, salesPersonId, setSalesPersonId,
  onRefreshSalesPerson, loadingSalesPerson,
  competitorId, setCompetitorId, setCompetitor, selectedCompetitorOrg,
  teams, assignedTeamId, setAssignedTeamId, onRefreshTeams, loadingTeams,
  staffList, assignedStaffId, setAssignedStaffId, onRefreshStaff, loadingStaff,
  subscriptionName, taxableTotal, effectiveGstRate, gstAmount, grandTotal,
  loading, customerId, productVariantId, handleCancel, handleSave,
}) => (
  <>
    <div style={wizardStyles.card}>
      <h3 style={wizardStyles.termH2}>
        <Calendar size={16} color="#2563eb" />
        3. Term & Duration
      </h3>

      <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
        {[1, 3, 6, 12, 24, 36].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => handleSetDuration(m)}
            style={wizardStyles.durationBtn}
          >
            {m === 12 ? '1 Year' : `${m}M`}
          </button>
        ))}
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <label style={wizardStyles.fieldLabel}>Start Date</label>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={wizardStyles.fieldInput} />
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <label style={wizardStyles.fieldLabel}>End Date</label>
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={wizardStyles.fieldInput} />
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <label style={wizardStyles.fieldLabel}>License Key</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            placeholder="LIC-XXXX-XXXX"
            style={{ ...wizardStyles.fieldInput, flex: 1, fontFamily: 'monospace' }}
          />
          <button
            type="button"
            onClick={handleGenerateLicenseKey}
            style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #2563eb', backgroundColor: '#eff6ff', color: '#2563eb' }}
          >
            <Key size={16} />
          </button>
        </div>
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Sales Person</label>
          {onRefreshSalesPerson && (
            <button type="button" onClick={onRefreshSalesPerson} disabled={loadingSalesPerson} style={mobileSectionStyles.refreshBtn}>
              <RefreshCw size={10} style={{ animation: loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} />
              Refresh
            </button>
          )}
        </div>
        <Select
          options={salesPersonOptions}
          async={salesPersonSearchConfig}
          value={salesPersonId}
          onChange={(val) => setSalesPersonId && setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
          placeholder="Search sales person (staff)..."
          clearable
        />
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <label style={wizardStyles.fieldLabel}>Competitor</label>
        <OrganisationSelect
          value={competitorId}
          onChange={(val, org) => {
            const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
            setCompetitorId && setCompetitorId(idStr);
            if (org && !Array.isArray(org)) {
              setCompetitor && setCompetitor(org.name || '');
            } else if (!idStr) {
              setCompetitor && setCompetitor('');
            }
          }}
          selectedOrganisation={selectedCompetitorOrg as any}
          baseFilter={{ organisationType: 'COMPETITOR' }}
          placeholder="Select competitor organisation..."
          variant="form"
          clearable
        />
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Assigned HR Team</label>
          {onRefreshTeams && (
            <button type="button" onClick={onRefreshTeams} disabled={loadingTeams} style={mobileSectionStyles.refreshBtn}>
              <RefreshCw size={10} style={{ animation: loadingTeams ? 'spin 1s linear infinite' : 'none' }} />
              Refresh
            </button>
          )}
        </div>
        <Select
          options={(teams || []).map((t: any) => ({
            label: t.name || t.team_name || `Team ${t.id}`,
            value: String(t.id),
          }))}
          value={assignedTeamId}
          onChange={(val) => setAssignedTeamId && setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
          placeholder="Select HR Team..."
        />
      </div>

      <div style={mobileSectionStyles.fieldGroup}>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Teammate</label>
          {onRefreshStaff && (
            <button type="button" onClick={onRefreshStaff} disabled={loadingStaff} style={mobileSectionStyles.refreshBtn} title="Refresh Teammates list">
              <RefreshCw size={10} style={{ animation: loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
              Refresh
            </button>
          )}
        </div>
        <Select
          options={(staffList || []).map((s: any) => ({
            label: `${s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || `Teammate #${s.id}`}${s.team_name ? ` (${s.team_name})` : ''}`,
            value: String(s.id || s.contact_id),
          }))}
          value={assignedStaffId}
          onChange={(val) => setAssignedStaffId && setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
          placeholder="Select Teammate..."
        />
      </div>
    </div>

    <div style={wizardStyles.card}>
      <h3 style={wizardStyles.termH2}>
        <ShieldCheck size={16} color="#2563eb" />
        4. Pricing Breakup
      </h3>
      <div style={{ padding: '0.85rem', borderRadius: '8px', backgroundColor: '#eff6ff', marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>Plan: <strong>{subscriptionName || 'Subscription'}</strong></div>
        <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>Subtotal: ₹{taxableTotal.toLocaleString('en-IN')}</div>
        <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>GST ({effectiveGstRate}%): ₹{gstAmount.toLocaleString('en-IN')}</div>
        <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1e40af', marginTop: '0.3rem' }}>
          Total: ₹{grandTotal.toLocaleString('en-IN')}
        </div>
      </div>
    </div>

    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: '#ffffff',
      borderTop: '1px solid #e2e8f0',
      padding: '0.75rem 1rem',
      display: 'flex',
      gap: '0.75rem',
      zIndex: 50,
    }}>
      <Button variant="secondary" style={{ flex: 1 }} onClick={handleCancel}>Cancel</Button>
      <Button variant="primary" style={{ flex: 1 }} disabled={loading || !customerId || !productVariantId} onClick={handleSave}>
        {loading ? 'Saving...' : '✓ Create'}
      </Button>
    </div>
  </>
);
