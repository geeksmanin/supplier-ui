import React from 'react';
import { Button, DraftBanner, Input, Select } from '@geeksman/core-ui';
import { ArrowLeft, Save } from 'lucide-react';
import { OrganisationSelect } from '../organisations/OrganisationSelect';
import { VOUCHER_TYPE_OPTIONS, type PartyEntryType, type PartyVoucherType } from './partyLedger.types';
import type { PartyEntryFormViewProps, PartyEntryFormMode } from './usePartyEntryFormPage';
import { partyLedgerStyles as s } from './partyLedger.styles';

const MODE_OPTIONS: Array<{ value: PartyEntryFormMode; label: string }> = [
  { value: 'entry', label: 'Voucher Entry' },
  { value: 'opening-balance', label: 'Opening Balance' },
];

const DIRECTION_OPTIONS: Array<{ value: PartyEntryType; label: string }> = [
  { value: 'DEBIT', label: 'DEBIT (Dr)' },
  { value: 'CREDIT', label: 'CREDIT (Cr)' },
];

export const PartyEntryFormPageMobile: React.FC<PartyEntryFormViewProps> = ({
  formData,
  submitting,
  draft,
  updateField,
  handleCancel,
  handleSubmit,
}) => {
  return (
    <form style={s.mobilePage} onSubmit={handleSubmit}>
      <div style={s.toolbar}>
        <Button type="button" variant="secondary" onClick={handleCancel}>
          <ArrowLeft size={14} /> Back
        </Button>
        <strong>{formData.mode === 'opening-balance' ? 'Opening Balance' : 'New Ledger Entry'}</strong>
      </div>

      <div style={s.page}>
        {draft.hasDraft && (
          <DraftBanner
            draftTime={draft.draftTime}
            onRestore={draft.handleRestoreDraft}
            onDismiss={draft.handleDismissDraft}
          />
        )}

        <div style={s.sectionCard}>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Party (Organisation) *</label>
            <OrganisationSelect
              value={formData.organisation_id}
              onChange={(val: any) => updateField('organisation_id', String(val || ''))}
              variant="form"
              showPreview
              placeholder="Search organisation..."
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Mode</label>
            <Select
              value={formData.mode}
              onChange={(val: any) => updateField('mode', (val || 'entry') as PartyEntryFormMode)}
              options={MODE_OPTIONS}
            />
          </div>
          {formData.mode === 'entry' && (
            <div style={s.fieldGroup}>
              <label style={s.fieldLabel}>Voucher Type</label>
              <Select
                value={formData.voucher_type}
                onChange={(val: any) => updateField('voucher_type', val as PartyVoucherType)}
                options={VOUCHER_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              />
            </div>
          )}
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Direction</label>
            <Select
              value={formData.entry_type}
              onChange={(val: any) => updateField('entry_type', val as PartyEntryType)}
              options={DIRECTION_OPTIONS}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Amount (INR) *</label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e: any) => updateField('amount', e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Transaction Date *</label>
            <Input
              type="date"
              value={formData.transaction_date}
              onChange={(e: any) => updateField('transaction_date', e.target.value)}
              required
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Reference</label>
            <Input
              value={formData.reference}
              onChange={(e: any) => updateField('reference', e.target.value)}
              placeholder="Optional reference"
            />
          </div>
          {formData.mode === 'entry' && (
            <div style={s.fieldGroup}>
              <label style={s.fieldLabel}>Origin Branch Tag</label>
              <Input
                value={formData.branch_code}
                onChange={(e: any) => updateField('branch_code', e.target.value)}
                placeholder="e.g. DL, MUM"
              />
            </div>
          )}
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Narration</label>
            <Input
              value={formData.narration}
              onChange={(e: any) => updateField('narration', e.target.value)}
              placeholder="Optional description"
            />
          </div>
        </div>

        <Button type="submit" variant="primary" disabled={submitting}>
          <Save size={15} /> {submitting ? 'Posting...' : 'Save & Post Entry'}
        </Button>
      </div>
    </form>
  );
};
