import React from 'react';
import {
  Building2, ArrowLeft, ShieldCheck, Calendar, Key, Sparkles, Save, Tag, ChevronDown, ChevronUp, RotateCcw, RefreshCw
} from 'lucide-react';
import { Button, Select, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { wizardStyles } from './SubscriptionWizard.styles';
import { SelectedResourceConfig } from './PlanEditionSelector';

export const SubscriptionHeaderBar: React.FC<{
  hasDraft: boolean;
  draftTime: string | null;
  onRestoreDraft: () => void;
  onDismissDraft: () => void;
  customerId: string;
  setCustomerId: (val: string) => void;
  selectedOrg: any;
  loading: boolean;
  productVariantId: string;
  onSave: () => void;
  onCancel: () => void;
}> = ({
  hasDraft, draftTime, onRestoreDraft, onDismissDraft, customerId, setCustomerId,
  selectedOrg, loading, productVariantId, onSave, onCancel,
}) => (
  <>
    {hasDraft && (
      <div style={wizardStyles.draftWrap}>
        <DraftBanner draftTime={draftTime} onRestore={onRestoreDraft} onDiscard={onDismissDraft} />
      </div>
    )}
    <div style={wizardStyles.stickyHeader}>
      <div style={wizardStyles.headerLeft}>
        <button type="button" onClick={onCancel} style={wizardStyles.backBtn}>
          <ArrowLeft size={16} color="#475569" />
        </button>
        <div style={wizardStyles.headerTitleRow}>
          <h1 style={wizardStyles.headerTitle}>
            <Sparkles size={18} color="#2563eb" />
            Subscription Setup:
          </h1>
          <div style={wizardStyles.orgSelectWrap}>
            <OrganisationSelect
              value={customerId}
              onChange={(val) => setCustomerId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
              selectedOrganisation={selectedOrg as any}
              placeholder="Search Customer (e.g. RWA, ABC)..."
              variant="form"
              showProfileLink={true}
            />
          </div>
        </div>
      </div>
      <div style={wizardStyles.headerActions}>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" disabled={loading || !customerId || !productVariantId} onClick={onSave} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Save size={15} />
          {loading ? 'Saving...' : 'Save Subscription (Ctrl+S)'}
        </Button>
      </div>
    </div>
  </>
);

export const CustomContractRatesCard: React.FC<{
  isCustomRatesOpen: boolean;
  isCustomRateActive: boolean;
  onToggleOpen: () => void;
  onRevertToCatalog: (e?: React.MouseEvent) => void;
  unitPrice: number;
  setUnitPrice: (v: number) => void;
  renewalPrice: number;
  setRenewalPrice: (v: number) => void;
  catalogBasePrice: number;
  catalogRenewalPrice: number;
  resources: SelectedResourceConfig[];
  setResources: React.Dispatch<React.SetStateAction<SelectedResourceConfig[]>>;
}> = ({
  isCustomRatesOpen, isCustomRateActive, onToggleOpen, onRevertToCatalog,
  unitPrice, setUnitPrice, renewalPrice, setRenewalPrice, catalogBasePrice, catalogRenewalPrice, resources, setResources,
}) => (
  <div style={{
    padding: '1rem 1.15rem',
    backgroundColor: isCustomRatesOpen ? '#f8fafc' : '#ffffff',
    border: isCustomRatesOpen ? '1.5px solid #93c5fd' : '1px solid #e2e8f0',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: isCustomRatesOpen ? '0.85rem' : '0.4rem',
  }}>
    <div onClick={onToggleOpen} style={wizardStyles.ratesHeader}>
      <div style={wizardStyles.ratesTitleRow}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: isCustomRatesOpen || isCustomRateActive ? 'rgba(37, 99, 235, 0.12)' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isCustomRatesOpen || isCustomRateActive ? '#2563eb' : '#64748b' }}>
          <Tag size={16} />
        </div>
        <div>
          <h3 style={wizardStyles.ratesTitle}>
            Custom Contract Rates (Admin Override)
            <span style={wizardStyles.optionalPill}>Optional</span>
          </h3>
          <p style={wizardStyles.ratesSubtitle}>
            Override standard catalog rates for this customer. Saved rates will be permanently stored and honored during renewals.
          </p>
        </div>
      </div>

      <div style={wizardStyles.headerActions}>
        {isCustomRateActive && (
          <>
            <span style={wizardStyles.activeBadge}>Custom Rates Active</span>
            <button type="button" onClick={onRevertToCatalog} title="Reset all prices to standard catalog" style={wizardStyles.revertBtn}>
              <RotateCcw size={12} /> Revert
            </button>
          </>
        )}
        {!isCustomRatesOpen ? (
          <span style={wizardStyles.customizeBadge}>+ Customize Rates <ChevronDown size={14} /></span>
        ) : (
          <span style={wizardStyles.collapseBadge}>Collapse <ChevronUp size={14} /></span>
        )}
      </div>
    </div>

    {!isCustomRatesOpen ? (
      <div style={wizardStyles.collapsedSummary}>
        <span>Using catalog rates: <strong>Base ₹{catalogBasePrice.toLocaleString('en-IN')}</strong>, <strong>Renewal ₹{catalogRenewalPrice.toLocaleString('en-IN')}</strong>.</span>
        <span style={{ color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>Click to override.</span>
      </div>
    ) : (
      <>
        <div style={wizardStyles.ratesGrid}>
          <div>
            <label style={wizardStyles.rateLabel}>Base Purchase Rate (₹)</label>
            <input type="number" min={0} value={unitPrice ?? ''} onChange={e => setUnitPrice(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))} placeholder={catalogBasePrice > 0 ? String(catalogBasePrice) : '0.00'} style={wizardStyles.ratesInput} />
            <span style={wizardStyles.rateHint}>Standard Catalog Rate: ₹{catalogBasePrice.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <label style={wizardStyles.rateLabel}>Base Renewal Rate (₹)</label>
            <input type="number" min={0} value={renewalPrice ?? ''} onChange={e => setRenewalPrice(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))} placeholder={catalogRenewalPrice > 0 ? String(catalogRenewalPrice) : '0.00'} style={wizardStyles.ratesInput} />
            <span style={wizardStyles.rateHint}>Standard Catalog Renewal: ₹{catalogRenewalPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {resources.length > 0 && (
          <div style={{ paddingTop: '0.25rem' }}>
            <label style={wizardStyles.addonHeading}>Resource Add-on Custom Rates</label>
            <div style={wizardStyles.addonList}>
              {resources.map((res, rIdx) => (
                <div key={res.resource_type} style={wizardStyles.addonRow}>
                  <div>
                    <div style={wizardStyles.addonTitle}>{res.display_name}</div>
                    <div style={wizardStyles.addonSub}>{res.included_quantity} included in base edition</div>
                  </div>
                  <div>
                    <label style={wizardStyles.addonLabel}>Add-on Purchase (₹/seat)</label>
                    <input type="number" min={0} value={res.addon_purchase_rate ?? ''} onChange={e => { const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)); setResources(prev => prev.map((r, i) => i === rIdx ? { ...r, addon_purchase_rate: val } : r)); }} placeholder="0.00" style={wizardStyles.addonInput} />
                  </div>
                  <div>
                    <label style={wizardStyles.addonLabel}>Add-on Renewal (₹/seat)</label>
                    <input type="number" min={0} value={res.addon_renewal_rate ?? ''} onChange={e => { const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)); setResources(prev => prev.map((r, i) => i === rIdx ? { ...r, addon_renewal_rate: val } : r)); }} placeholder="0.00" style={wizardStyles.addonInput} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </>
    )}
  </div>
);

export const SubscriptionTermSection: React.FC<any> = ({
  startDate, setStartDate, endDate, setEndDate, licenseNumber, setLicenseNumber, handleGenerateLicenseKey, handleSetDuration,
  salesPersonOptions, salesPersonSearchConfig, salesPersonId, setSalesPersonId, onRefreshSalesPerson, loadingSalesPerson,
  competitorId, setCompetitorId, setCompetitor, selectedCompetitorOrg,
  teams, assignedTeamId, setAssignedTeamId, onRefreshTeams, loadingTeams,
  staffList, assignedStaffId, setAssignedStaffId, onRefreshStaff, loadingStaff,
  remarks, setRemarks,
}) => (
  <div style={wizardStyles.termCard}>
    <h2 style={wizardStyles.termH2}>
      <Calendar size={18} color="#2563eb" />
      2. Term Duration & License Key
    </h2>
    <p style={wizardStyles.termSubText}>Configure subscription duration, start/end dates, license key, and internal notes.</p>

    <div style={{ marginBottom: '1.25rem' }}>
      <label style={wizardStyles.fieldLabel}>Term Duration Quick Pick</label>
      <div style={wizardStyles.presetWrap}>
        {[{ months: 1, label: '1 Month' }, { months: 3, label: '3 Months' }, { months: 6, label: '6 Months' }, { months: 12, label: '1 Year (12M)' }, { months: 24, label: '2 Years (24M)' }, { months: 36, label: '3 Years (36M)' }].map(opt => (
          <button key={opt.months} type="button" onClick={() => handleSetDuration(opt.months)} style={wizardStyles.durationBtn}>{opt.label}</button>
        ))}
      </div>
    </div>

    <div style={wizardStyles.datesGrid}>
      <div>
        <label style={wizardStyles.fieldLabel}>Start Date <span style={{ color: '#ef4444' }}>*</span></label>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={wizardStyles.fieldInput} />
      </div>
      <div>
        <label style={wizardStyles.fieldLabel}>End Date <span style={{ color: '#ef4444' }}>*</span></label>
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={wizardStyles.fieldInput} />
      </div>
      <div>
        <label style={wizardStyles.fieldLabel}>License Key / Activation Number</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input type="text" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder="LIC-XXXX-XXXX" style={wizardStyles.licenseInput} />
          <button type="button" onClick={handleGenerateLicenseKey} style={wizardStyles.generateBtn} title="Generate Random License Key">
            <Key size={16} /> Generate
          </button>
        </div>
      </div>
    </div>

    <div style={wizardStyles.assignGrid}>
      <div>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Sales Person</label>
          {onRefreshSalesPerson && (
            <button type="button" onClick={onRefreshSalesPerson} disabled={loadingSalesPerson} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 600, color: '#2563eb', background: 'none', border: 'none', cursor: loadingSalesPerson ? 'wait' : 'pointer', padding: '2px 4px' }}>
              <RefreshCw size={11} style={{ animation: loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          )}
        </div>
        <Select options={salesPersonOptions} async={salesPersonSearchConfig} value={salesPersonId} onChange={(val) => setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))} placeholder="Search sales person (staff)..." clearable />
      </div>

      <div>
        <div style={wizardStyles.inlineHeaderRow}><label style={wizardStyles.inlineLabel}>Competitor</label></div>
        <OrganisationSelect
          value={competitorId}
          onChange={(val, org) => {
            const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
            setCompetitorId(idStr);
            if (org && !Array.isArray(org)) setCompetitor?.(org.name || '');
            else if (!idStr) setCompetitor?.('');
          }}
          selectedOrganisation={selectedCompetitorOrg as any}
          baseFilter={{ organisationType: 'COMPETITOR' }}
          placeholder="Select competitor organisation..."
          variant="form"
          clearable
        />
      </div>

      <div>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Assigned HR Team</label>
          {onRefreshTeams && (
            <button type="button" onClick={onRefreshTeams} disabled={loadingTeams} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 600, color: '#2563eb', background: 'none', border: 'none', cursor: loadingTeams ? 'wait' : 'pointer', padding: '2px 4px' }}>
              <RefreshCw size={11} style={{ animation: loadingTeams ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          )}
        </div>
        <Select options={(teams || []).map((t: any, i: number) => ({ label: t.name || t.team_name || `Team #${i + 1}`, value: String(t.id) }))} value={assignedTeamId} onChange={(val) => setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))} placeholder="Select HR Team..." />
      </div>

      <div>
        <div style={wizardStyles.inlineHeaderRow}>
          <label style={wizardStyles.inlineLabel}>Teammate</label>
          {onRefreshStaff && (
            <button type="button" onClick={onRefreshStaff} disabled={loadingStaff} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 600, color: '#2563eb', background: 'none', border: 'none', cursor: loadingStaff ? 'wait' : 'pointer', padding: '2px 4px' }}>
              <RefreshCw size={11} style={{ animation: loadingStaff ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          )}
        </div>
        <Select options={(staffList || []).map((s: any, i: number) => ({ label: `${s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || `Teammate #${i + 1}`}${s.team_name ? ` (${s.team_name})` : ''}`, value: String(s.id || s.contact_id) }))} value={assignedStaffId} onChange={(val) => setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))} placeholder="Select Teammate..." />
      </div>
    </div>

    <div>
      <label style={wizardStyles.fieldLabel}>Internal Remarks / Order Notes</label>
      <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add any internal order notes or special terms..." rows={2} style={wizardStyles.fieldInput} />
    </div>
  </div>
);

export const SubscriptionSummarySidebar: React.FC<any> = ({
  selectedOrg, hsnRecord, variantDetail, cgstRate, sgstRate, effectiveGstRate, licenseNumber,
  subscriptionName, selectedVariant, effectiveBasePrice, extraResourcesBreakdown, taxableTotal,
  gstAmount, grandTotal, renewalGrandTotal, effectiveRenewalBase, renewalExtraTotal,
  loading, customerId, productVariantId, onSave, onCancel,
}) => (
  <div style={wizardStyles.sidebarWrap}>
    {selectedOrg && (
      <div style={wizardStyles.orgCard}>
        <div style={wizardStyles.orgIcon}><Building2 size={20} /></div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={wizardStyles.orgName}>{selectedOrg.name}</div>
          <div style={wizardStyles.orgMeta}>{selectedOrg.phone || selectedOrg.email || selectedOrg.gstin || 'Customer Account'}</div>
        </div>
      </div>
    )}

    <div style={wizardStyles.summaryCard}>
      <h2 style={wizardStyles.summaryTitle}>
        <ShieldCheck size={18} color="#2563eb" />
        Invoice & Tax Breakdown
      </h2>
      <div style={wizardStyles.hsnBox}>
        <div><strong>HSN Code:</strong> {hsnRecord?.hsn || variantDetail?.hsn || '9983'}</div>
        <div><strong>Tax Rates:</strong> CGST {cgstRate}% + SGST {sgstRate}% (Total {effectiveGstRate}%)</div>
        {licenseNumber && <div><strong>License Key:</strong> <code style={{ backgroundColor: '#e2e8f0', padding: '1px 5px', borderRadius: '4px' }}>{licenseNumber}</code></div>}
      </div>

      <div style={wizardStyles.tableBox}>
        <div style={wizardStyles.tableHead}><span>Item</span><span>Amount</span></div>
        <div style={wizardStyles.tableRow}>
          <span style={{ color: '#0f172a', fontWeight: 500 }}>Base ({subscriptionName || selectedVariant?.name || 'Plan'})</span>
          <span style={{ fontWeight: 600 }}>₹{effectiveBasePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
        {extraResourcesBreakdown.map((item: any, idx: number) => (
          <div key={idx} style={wizardStyles.tableRow}>
            <span style={{ color: '#334155' }}>+ {item.display_name} ({item.extra} extra @ ₹{item.rate})</span>
            <span style={{ fontWeight: 600 }}>₹{item.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
        ))}
        <div style={wizardStyles.subtotalRow}>
          <span style={{ color: '#475569' }}>Subtotal</span>
          <span style={{ fontWeight: 600 }}>₹{taxableTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
        <div style={wizardStyles.subtotalRow}>
          <span style={{ color: '#475569' }}>GST ({effectiveGstRate}%)</span>
          <span style={{ fontWeight: 600 }}>₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
        <div style={wizardStyles.totalRow}>
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e40af' }}>Total Payable</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e40af' }}>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      <div style={wizardStyles.renewalCard}>
        <div style={{ fontWeight: 800, display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
          <span>Contracted Renewal Projection:</span>
          <span>₹{renewalGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}/yr</span>
        </div>
        <div style={{ color: '#15803d', fontSize: '0.72rem' }}>
          Includes Base: ₹{effectiveRenewalBase.toLocaleString('en-IN')} + Addons: ₹{renewalExtraTotal.toLocaleString('en-IN')} (+ {effectiveGstRate}% GST). Stored for automated renewals.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <Button variant="primary" disabled={loading || !customerId || !productVariantId} onClick={onSave} style={wizardStyles.saveFullBtn}>
          <Save size={16} />
          {loading ? 'Saving Subscription...' : 'Save Subscription (Ctrl+S)'}
        </Button>
        <Button variant="secondary" onClick={onCancel} style={{ width: '100%' }}>Cancel</Button>
      </div>
    </div>
  </div>
);
