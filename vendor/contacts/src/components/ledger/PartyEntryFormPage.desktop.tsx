import React from 'react';
import { Button, DraftBanner, Input, Select } from '@geeksman/core-ui';
import { ArrowLeft, RotateCcw, Save } from 'lucide-react';
import { OrganisationSelect } from '../organisations/OrganisationSelect';
import { VOUCHER_TYPE_OPTIONS, type PartyEntryType, type PartyVoucherType } from './partyLedger.types';
import type { PartyEntryFormViewProps, PartyEntryFormMode } from './usePartyEntryFormPage';
import { partyLedgerStyles as s } from './partyLedger.styles';

const MODE_OPTIONS: Array<{ value: PartyEntryFormMode; label: string }> = [
  { value: 'entry', label: 'Voucher Entry (Invoice / Bill / Receipt / Payment / Note)' },
  { value: 'opening-balance', label: 'Opening Balance' },
];

const DIRECTION_OPTIONS: Array<{ value: PartyEntryType; label: string }> = [
  { value: 'DEBIT', label: 'DEBIT — Receivable Increase (Dr)' },
  { value: 'CREDIT', label: 'CREDIT — Payable Increase / Receipt (Cr)' },
];

export const PartyEntryFormPageDesktop: React.FC<PartyEntryFormViewProps> = ({
  formData,
  submitting,
  draft,
  updateField,
  handleReset,
  handleCancel,
  handleSubmit,
}) => {
  return (
    <form style={s.formPage} onSubmit={handleSubmit}>
      <div style={s.toolbar}>
        <div style={s.toolbarActions}>
          <Button type="button" variant="secondary" onClick={handleCancel}>
            <ArrowLeft size={14} /> Back
          </Button>
          <strong>
            {formData.mode === 'opening-balance'
              ? 'Post Party Opening Balance'
              : 'Record Company-Wide Party Ledger Entry'}
          </strong>
        </div>
        <div style={s.toolbarActions}>
          <Button type="button" variant="secondary" onClick={handleReset}>
            <RotateCcw size={14} /> Clear
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            <Save size={14} /> {submitting ? 'Posting...' : 'Post Entry'}
          </Button>
        </div>
      </div>

      {draft.hasDraft && (
        <DraftBanner
          draftTime={draft.draftTime}
          onRestore={draft.handleRestoreDraft}
          onDismiss={draft.handleDismissDraft}
        />
      )}

      <div style={s.sectionCard}>
        <div style={s.sectionTitle}>1. Party & Entry Mode</div>
        <div style={s.fieldGrid}>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Party (Organisation) *</label>
            <OrganisationSelect
              value={formData.organisation_id}
              onChange={(val: any) => updateField('organisation_id', String(val || ''))}
              variant="form"
              showPreview
              placeholder="Search organisation by name or code..."
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Entry Mode *</label>
            <Select
              value={formData.mode}
              onChange={(val: any) => updateField('mode', (val || 'entry') as PartyEntryFormMode)}
              options={MODE_OPTIONS}
            />
          </div>
        </div>
      </div>

      <div style={s.sectionCard}>
        <div style={s.sectionTitle}>2. Financial Transaction Details</div>
        <div style={s.fieldGrid}>
          {formData.mode === 'entry' && (
            <div style={s.fieldGroup}>
              <label style={s.fieldLabel}>Voucher Type *</label>
              <Select
                value={formData.voucher_type}
                onChange={(val: any) => updateField('voucher_type', val as PartyVoucherType)}
                options={VOUCHER_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              />
            </div>
          )}
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Entry Direction (Dr / Cr) *</label>
            <Select
              value={formData.entry_type}
              onChange={(val: any) => updateField('entry_type', val as PartyEntryType)}
              options={DIRECTION_OPTIONS}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel} htmlFor="party-entry-amount">
              Amount (INR) *
            </label>
            <Input
              id="party-entry-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e: any) => updateField('amount', e.target.value)}
              placeholder="e.g. 2500.00"
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel} htmlFor="party-entry-date">
              Transaction Date *
            </label>
            <Input
              id="party-entry-date"
              type="date"
              value={formData.transaction_date}
              onChange={(e: any) => updateField('transaction_date', e.target.value)}
              required
            />
          </div>
        </div>
      </div>

      <div style={s.sectionCard}>
        <div style={s.sectionTitle}>3. Reference, Audit Metadata & Narration</div>
        <div style={s.fieldGrid}>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel} htmlFor="party-entry-ref">
              Idempotency Reference
            </label>
            <Input
              id="party-entry-ref"
              value={formData.reference}
              onChange={(e: any) => updateField('reference', e.target.value)}
              placeholder="e.g. INV-2026-0042"
            />
          </div>
          {formData.mode === 'entry' && (
            <>
              <div style={s.fieldGroup}>
                <label style={s.fieldLabel} htmlFor="party-entry-contra">
                  Contra Account Label
                </label>
                <Input
                  id="party-entry-contra"
                  value={formData.contra_account}
                  onChange={(e: any) => updateField('contra_account', e.target.value)}
                  placeholder="SALES / RECEIPT / PURCHASE / PAYMENT"
                />
              </div>
              <div style={s.fieldGroup}>
                <label style={s.fieldLabel} htmlFor="party-entry-branch">
                  Origin Branch Audit Tag (Optional)
                </label>
                <Input
                  id="party-entry-branch"
                  value={formData.branch_code}
                  onChange={(e: any) => updateField('branch_code', e.target.value)}
                  placeholder="e.g. DL, MUM, HQ"
                />
              </div>
            </>
          )}
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel} htmlFor="party-entry-narration">
              Narration
            </label>
            <Input
              id="party-entry-narration"
              value={formData.narration}
              onChange={(e: any) => updateField('narration', e.target.value)}
              placeholder="Description shown on chronological party statement"
            />
          </div>
        </div>
      </div>

      <div style={s.stickyFooter}>
        <Button type="button" variant="secondary" onClick={handleCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          <Save size={15} /> {submitting ? 'Posting...' : 'Save & Post Entry'}
        </Button>
      </div>
    </form>
  );
};
