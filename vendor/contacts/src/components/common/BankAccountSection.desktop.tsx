import React from 'react';
import { Landmark, Plus, Trash2, Edit2, Star, CheckCircle, Copy, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { BankAccountSectionProps, ACCOUNT_TYPE_OPTIONS, useBankAccountManager } from './BankAccount.types';
import { bankStyles } from './BankAccountSection.styles';

export const BankAccountSectionDesktop: React.FC<BankAccountSectionProps> = (props) => {
  const { readonly = false, defaultAccountHolderName = '' } = props;
  const manager = useBankAccountManager(props);

  return (
    <div style={bankStyles.containerDesktop}>
      {/* Header */}
      <div style={bankStyles.headerDesktop}>
        <div style={bankStyles.headerLeftDesktop}>
          <div style={bankStyles.headerIconDesktop}>
            <Landmark size={20} />
          </div>
          <div>
            <h3 style={bankStyles.titleDesktop}>
              Bank Information
            </h3>
            <p style={bankStyles.subtitleDesktop}>
              Manage banking credentials, IFSC, and payout accounts
            </p>
          </div>
        </div>

        {!readonly && (
          <Button
            type="button"
            variant="primary"
            onClick={manager.openAddModal}
            style={bankStyles.addBtnDesktop}
          >
            <Plus size={16} />
            <span>Add Bank Account</span>
          </Button>
        )}
      </div>

      {/* Content */}
      {manager.loading ? (
        <div style={bankStyles.loadingDesktop}>
          <Loader2 size={20} className="animate-spin" />
          <span>Loading bank accounts...</span>
        </div>
      ) : manager.activeAccounts.length === 0 ? (
        <div style={bankStyles.emptyStateDesktop}>
          <Landmark size={36} style={bankStyles.emptyIconDesktop} />
          <div style={bankStyles.emptyTitleDesktop}>
            No bank accounts recorded yet
          </div>
          <p style={bankStyles.emptyTextDesktop}>
            Add bank account details to enable smooth payments and automated reconciliations.
          </p>
          {!readonly && (
            <Button
              type="button"
              variant="secondary"
              onClick={manager.openAddModal}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <Plus size={15} />
              <span>Add First Bank Account</span>
            </Button>
          )}
        </div>
      ) : (
        <div style={bankStyles.gridDesktop}>
          {manager.activeAccounts.map((acc, index) => {
            const accId = acc.id || `bank-acc-${index}`;
            const isPrimaryAcc = Boolean(acc.is_primary);
            const accHolder = acc.account_holder_name || acc.account_holder || defaultAccountHolderName;
            const ifscCode = acc.ifsc_code || acc.ifsc || '';

            return (
              <div
                key={accId}
                style={isPrimaryAcc ? bankStyles.cardPrimary : bankStyles.cardNormal}
              >
                {/* Badges Bar */}
                <div style={bankStyles.badgesRow}>
                  <span style={acc.account_type === 'Savings' ? bankStyles.typeBadgeSavings : bankStyles.typeBadgeCurrent}>
                    {acc.account_type || 'Current'}
                  </span>

                  {isPrimaryAcc ? (
                    <span style={bankStyles.primaryBadge}>
                      <Star size={12} fill="#2563eb" /> Primary
                    </span>
                  ) : !readonly ? (
                    <button
                      type="button"
                      onClick={() => manager.handleSetPrimary(index, acc.id)}
                      disabled={manager.actionLoading}
                      style={bankStyles.setPrimaryBtn}
                      title="Make this primary"
                    >
                      <Star size={12} /> Set Primary
                    </button>
                  ) : null}
                </div>

                {/* Bank Name & Branch */}
                <div style={bankStyles.bankName}>
                  {acc.bank_name}
                </div>
                {acc.branch_name && (
                  <div style={bankStyles.branchName}>
                    Branch: {acc.branch_name}
                  </div>
                )}

                {/* Account Details Table */}
                <div style={isPrimaryAcc ? bankStyles.detailsTablePrimary : bankStyles.detailsTableNormal}>
                  <div style={bankStyles.rowBetweenCenter}>
                    <span style={bankStyles.dimLabel}>Account No:</span>
                    <span style={bankStyles.boldMono}>
                      {acc.account_number}
                      <button
                        type="button"
                        onClick={() => manager.copyToClipboard(acc.account_number, accId)}
                        style={bankStyles.copyIconBtn}
                        title="Copy Account Number"
                      >
                        {manager.copiedId === accId ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                      </button>
                    </span>
                  </div>

                  {accHolder && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>A/C Holder:</span>
                      <span style={bankStyles.holderName}>{accHolder}</span>
                    </div>
                  )}

                  {ifscCode && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>IFSC:</span>
                      <span style={bankStyles.ifscCode}>{ifscCode}</span>
                    </div>
                  )}

                  {acc.upi_id && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>UPI ID:</span>
                      <span style={bankStyles.upiId}>{acc.upi_id}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {!readonly && (
                  <div style={bankStyles.actionsRow}>
                    <button
                      type="button"
                      onClick={() => manager.openEditModal(acc, index)}
                      style={bankStyles.editBtn}
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => manager.handleDelete(index, acc.id)}
                      disabled={manager.actionLoading}
                      style={bankStyles.deleteBtn}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Desktop Modal Dialog */}
      {manager.isModalOpen && (
        <div style={bankStyles.modalOverlayDesktop}>
          <div style={bankStyles.modalContentDesktop}>
            {/* Modal Header */}
            <div style={bankStyles.modalHeader}>
              <div style={bankStyles.modalTitleWrap}>
                <Landmark size={20} color="#2563eb" />
                <h3 style={bankStyles.modalTitle}>
                  {manager.editingIndex !== null ? 'Edit Bank Account' : 'Add Bank Account'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => manager.setIsModalOpen(false)}
                style={bankStyles.closeBtn}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div style={bankStyles.modalBody}>
              {manager.formError && (
                <div style={bankStyles.errorAlert}>
                  <AlertCircle size={15} />
                  <span>{manager.formError}</span>
                </div>
              )}

              {/* IFSC with Auto-Lookup */}
              <div>
                <label style={bankStyles.labelBlock}>
                  IFSC Code (Auto-fetches Bank & Branch)
                </label>
                <div style={bankStyles.posRelative}>
                  <Input
                    placeholder="e.g. HDFC0001234"
                    value={manager.ifsc}
                    onChange={(e: any) => manager.handleIfscLookup(e.target.value)}
                    maxLength={11}
                    style={bankStyles.ifscInput}
                  />
                  <div style={bankStyles.ifscIconPos}>
                    {manager.ifscLoading && <Loader2 size={16} className="animate-spin" color="#2563eb" />}
                    {manager.ifscVerified && (
                      <span style={bankStyles.ifscSuccessHint}>
                        <CheckCircle size={15} /> Verified
                      </span>
                    )}
                  </div>
                </div>
                {manager.ifscError && (
                  <span style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem', display: 'block' }}>
                    {manager.ifscError}
                  </span>
                )}
              </div>

              {/* Bank Name & Branch Name */}
              <div style={bankStyles.grid2Col}>
                <div>
                  <label style={bankStyles.labelBlock}>
                    Bank Name <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <Input
                    placeholder="e.g. HDFC Bank"
                    value={manager.bankName}
                    onChange={(e: any) => manager.setBankName(e.target.value)}
                  />
                </div>
                <div>
                  <label style={bankStyles.labelBlock}>
                    Branch Name
                  </label>
                  <Input
                    placeholder="e.g. Connaught Place"
                    value={manager.branchName}
                    onChange={(e: any) => manager.setBranchName(e.target.value)}
                  />
                </div>
              </div>

              {/* Account Number & Account Type */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '0.75rem' }}>
                <div>
                  <label style={bankStyles.labelBlock}>
                    Account Number <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <Input
                    placeholder="e.g. 50200012345678"
                    value={manager.accountNumber}
                    onChange={(e: any) => manager.setAccountNumber(e.target.value)}
                    style={{ fontFamily: 'monospace' }}
                  />
                </div>
                <div>
                  <label style={bankStyles.labelBlock}>
                    Account Type
                  </label>
                  <Select
                    value={manager.accountType}
                    onChange={(val: any) => manager.setAccountType(val)}
                    options={ACCOUNT_TYPE_OPTIONS}
                  />
                </div>
              </div>

              {/* Account Holder Name */}
              <div>
                <label style={bankStyles.labelBlock}>
                  Account Holder Name
                </label>
                <Input
                  placeholder="e.g. Apex Enterprises"
                  value={manager.accountHolder}
                  onChange={(e: any) => manager.setAccountHolder(e.target.value)}
                />
              </div>

              {/* UPI ID */}
              <div>
                <label style={bankStyles.labelBlock}>
                  UPI ID (Optional)
                </label>
                <Input
                  placeholder="e.g. apex@okhdfcbank"
                  value={manager.upiId}
                  onChange={(e: any) => manager.setUpiId(e.target.value)}
                />
              </div>

              {/* Make Primary Checkbox */}
              <label style={bankStyles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={manager.isPrimary}
                  onChange={(e) => manager.setIsPrimary(e.target.checked)}
                  style={bankStyles.checkboxInput}
                />
                <span>Set as primary bank account for this entity</span>
              </label>
            </div>

            {/* Modal Footer */}
            <div style={bankStyles.modalFooter}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => manager.setIsModalOpen(false)}
                disabled={manager.actionLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={manager.handleSaveModal}
                disabled={manager.actionLoading}
              >
                {manager.actionLoading ? 'Saving...' : manager.editingIndex !== null ? 'Update Account' : 'Save Account'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
