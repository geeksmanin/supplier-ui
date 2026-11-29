import React from 'react';
import { CreditCard, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { BankAccountItemData } from './CreateOrganisationCard.types';
import { BANK_ACCOUNT_TYPE_OPTIONS } from '../hooks/useOrganisationFormCard';

export interface CreateOrgBankAccountsSectionProps {
  bankAccounts: BankAccountItemData[];
  draftBankName: string;
  setDraftBankName: (v: string) => void;
  draftAccountNumber: string;
  setDraftAccountNumber: (v: string) => void;
  draftIfscCode: string;
  setDraftIfscCode: (v: string) => void;
  draftAccountHolder: string;
  setDraftAccountHolder: (v: string) => void;
  draftAccountType: string;
  setDraftAccountType: (v: string) => void;
  draftBankIsPrimary: boolean;
  setDraftBankIsPrimary: (v: boolean) => void;
  handleAddBank: () => void;
  handleRemoveBank: (idx: number) => void;
  handleSetPrimaryBank: (idx: number) => void;
}

export const CreateOrgBankAccountsSection: React.FC<CreateOrgBankAccountsSectionProps> = ({
  bankAccounts,
  draftBankName,
  setDraftBankName,
  draftAccountNumber,
  setDraftAccountNumber,
  draftIfscCode,
  setDraftIfscCode,
  draftAccountHolder,
  setDraftAccountHolder,
  draftAccountType,
  setDraftAccountType,
  draftBankIsPrimary,
  setDraftBankIsPrimary,
  handleAddBank,
  handleRemoveBank,
  handleSetPrimaryBank,
}) => {
  return (
    <div className="business-create-section">
      <div className="business-section-title">
        <CreditCard size={16} color="var(--primary, #008069)" />
        <span>6. Settlement & Payout Bank Accounts ({bankAccounts.length})</span>
      </div>

      {/* Inline Entry Bar */}
      <div style={{ background: 'var(--bg-secondary)', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)', marginBottom: 14 }}>
        <div className="business-form-grid-3" style={{ marginBottom: 10 }}>
          <div className="business-field-group">
            <label className="business-field-label">Bank Name</label>
            <input
              type="text"
              value={draftBankName}
              onChange={(e) => setDraftBankName(e.target.value)}
              placeholder="e.g. HDFC Bank"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Account Number</label>
            <input
              type="text"
              value={draftAccountNumber}
              onChange={(e) => setDraftAccountNumber(e.target.value)}
              placeholder="e.g. 50200012345678"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">IFSC Code</label>
            <input
              type="text"
              value={draftIfscCode}
              onChange={(e) => setDraftIfscCode(e.target.value.toUpperCase())}
              placeholder="e.g. HDFC0001234"
              className="business-field-input"
              style={{ textTransform: 'uppercase' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="business-field-group" style={{ flex: 1, minWidth: 180 }}>
            <label className="business-field-label">Account Holder Name (Optional)</label>
            <input
              type="text"
              value={draftAccountHolder}
              onChange={(e) => setDraftAccountHolder(e.target.value)}
              placeholder="e.g. Swastik Associates Pvt Ltd"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group" style={{ width: 160 }}>
            <label className="business-field-label">Account Type</label>
            <Select
              options={BANK_ACCOUNT_TYPE_OPTIONS}
              value={draftAccountType}
              onChange={(val) => setDraftAccountType(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', paddingBottom: 10 }}>
            <input
              type="checkbox"
              checked={draftBankIsPrimary}
              onChange={(e) => setDraftBankIsPrimary(e.target.checked)}
            />
            Primary Account
          </label>

          <button
            type="button"
            onClick={handleAddBank}
            className="business-btn-create"
            style={{ padding: '9px 18px', fontSize: 13, height: 40, whiteSpace: 'nowrap' }}
          >
            <Plus size={14} /> Add Bank
          </button>
        </div>
      </div>

      {/* Added Bank Accounts Table */}
      {bankAccounts.length > 0 && (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Bank</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Account Number</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>IFSC Code</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Holder</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '8px 12px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bankAccounts.map((b, idx) => (
                <tr key={b.id || idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{b.bank_name}</span>
                      {b.is_primary && (
                        <span style={{ display: 'inline-block', padding: '1px 6px', borderRadius: 4, background: 'var(--primary-light)', fontSize: 10, color: 'var(--primary)', fontWeight: 700 }}>
                          PRIMARY
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                    {b.account_number}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                    {b.ifsc_code}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {b.account_holder_name || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {b.account_type || 'Current'}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                      {!b.is_primary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryBank(idx)}
                          title="Make Primary Account"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }}
                        >
                          Set Primary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveBank(idx)}
                        title="Remove bank account"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 4 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
