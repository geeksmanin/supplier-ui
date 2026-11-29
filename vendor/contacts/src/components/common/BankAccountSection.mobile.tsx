import React from 'react';
import { Landmark, Plus, Trash2, Edit2, Star, CheckCircle, Copy, Check, AlertCircle, Loader2, X } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { BankAccountSectionProps, ACCOUNT_TYPE_OPTIONS, useBankAccountManager } from './BankAccount.types';
import { bankStyles } from './BankAccountSection.styles';

export const BankAccountSectionMobile: React.FC<BankAccountSectionProps> = (props) => {
  const { readonly = false, defaultAccountHolderName = '' } = props;
  const manager = useBankAccountManager(props);

  return (
    <div style={bankStyles.containerMobile}>
      {/* Mobile Header */}
      <div style={bankStyles.headerMobile}>
        <div style={bankStyles.headerLeftMobile}>
          <Landmark size={20} color="#2563eb" />
          <div>
            <h3 style={bankStyles.titleMobile}>
              Bank Accounts
            </h3>
            <p style={bankStyles.subtitleMobile}>
              Banking & payout credentials
            </p>
          </div>
        </div>

        {!readonly && (
          <Button
            type="button"
            variant="primary"
            onClick={manager.openAddModal}
            style={bankStyles.addBtnMobile}
          >
            <Plus size={15} />
            <span>Add</span>
          </Button>
        )}
      </div>

      {/* Content */}
      {manager.loading ? (
        <div style={bankStyles.loadingMobile}>
          <Loader2 size={18} className="animate-spin" />
          <span>Loading...</span>
        </div>
      ) : manager.activeAccounts.length === 0 ? (
        <div style={bankStyles.emptyStateMobile}>
          <Landmark size={32} style={bankStyles.emptyIconMobile} />
          <div style={bankStyles.emptyTitleMobile}>
            No bank accounts yet
          </div>
          <p style={bankStyles.emptyTextMobile}>
            Add accounts for fast settlements and reconciliations.
          </p>
          {!readonly && (
            <Button
              type="button"
              variant="secondary"
              onClick={manager.openAddModal}
              style={{ minHeight: '38px', fontSize: '0.8125rem' }}
            >
              <Plus size={14} style={{ marginRight: '4px' }} /> Add Bank Account
            </Button>
          )}
        </div>
      ) : (
        <div style={bankStyles.listMobile}>
          {manager.activeAccounts.map((acc, index) => {
            const accId = acc.id || `mobile-acc-${index}`;
            const isPrimaryAcc = Boolean(acc.is_primary);
            const accHolder = acc.account_holder_name || acc.account_holder || defaultAccountHolderName;
            const ifscCode = acc.ifsc_code || acc.ifsc || '';

            return (
              <div
                key={accId}
                style={isPrimaryAcc ? bankStyles.cardPrimaryMobile : bankStyles.cardNormalMobile}
              >
                {/* Badges & Set Primary */}
                <div style={bankStyles.badgesRowMobile}>
                  <span style={acc.account_type === 'Savings' ? bankStyles.mobileTypeBadgeSavings : bankStyles.mobileTypeBadgeCurrent}>
                    {acc.account_type || 'Current'}
                  </span>

                  {isPrimaryAcc ? (
                    <span style={bankStyles.mobilePrimaryBadge}>
                      <Star size={10} fill="#2563eb" /> Primary
                    </span>
                  ) : !readonly ? (
                    <button
                      type="button"
                      onClick={() => manager.handleSetPrimary(index, acc.id)}
                      disabled={manager.actionLoading}
                      style={bankStyles.mobileMakePrimaryBtn}
                    >
                      <Star size={11} /> Make Primary
                    </button>
                  ) : null}
                </div>

                {/* Bank Name */}
                <div style={bankStyles.mobileBankName}>
                  {acc.bank_name}
                </div>
                {acc.branch_name && (
                  <div style={bankStyles.mobileBranchName}>
                    {acc.branch_name}
                  </div>
                )}

                {/* Account Details Box */}
                <div style={isPrimaryAcc ? bankStyles.mobileDetailsTablePrimary : bankStyles.mobileDetailsTableNormal}>
                  <div style={bankStyles.rowBetweenCenter}>
                    <span style={bankStyles.dimLabel}>Account:</span>
                    <span style={bankStyles.mobileBoldMono}>
                      {acc.account_number}
                      <button
                        type="button"
                        onClick={() => manager.copyToClipboard(acc.account_number, accId)}
                        style={bankStyles.mobileCopyBtn}
                      >
                        {manager.copiedId === accId ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                      </button>
                    </span>
                  </div>

                  {accHolder && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>Holder:</span>
                      <span style={bankStyles.holderName}>{accHolder}</span>
                    </div>
                  )}

                  {ifscCode && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>IFSC:</span>
                      <span style={bankStyles.mobileIfscCode}>{ifscCode}</span>
                    </div>
                  )}

                  {acc.upi_id && (
                    <div style={bankStyles.rowBetween}>
                      <span style={bankStyles.dimLabel}>UPI:</span>
                      <span style={bankStyles.upiId}>{acc.upi_id}</span>
                    </div>
                  )}
                </div>

                {/* Mobile Touch Actions */}
                {!readonly && (
                  <div style={bankStyles.mobileActionsRow}>
                    <button
                      type="button"
                      onClick={() => manager.openEditModal(acc, index)}
                      style={bankStyles.mobileEditBtn}
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => manager.handleDelete(index, acc.id)}
                      disabled={manager.actionLoading}
                      style={bankStyles.mobileDeleteBtn}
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

      {/* Mobile Slide-Up Bottom Sheet Drawer */}
      {manager.isModalOpen && (
        <div style={bankStyles.modalOverlayMobile}>
          {/* Backdrop Tap */}
          <div
            onClick={() => manager.setIsModalOpen(false)}
            style={bankStyles.mobileBackdrop}
          />

          {/* Bottom Sheet Modal */}
          <div style={bankStyles.mobileSheetModal}>
            {/* Sheet Handle & Header */}
            <div style={bankStyles.mobileSheetHeader}>
              <div style={bankStyles.mobileSheetHandle} />
              <div style={bankStyles.mobileSheetTitleRow}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Landmark size={18} color="#2563eb" />
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                    {manager.editingIndex !== null ? 'Edit Bank Account' : 'Add Bank Account'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => manager.setIsModalOpen(false)}
                  style={bankStyles.mobileSheetCloseBtn}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Sheet Body */}
            <div style={bankStyles.mobileSheetBody}>
              {manager.formError && (
                <div style={bankStyles.mobileErrorAlert}>
                  <AlertCircle size={14} />
                  <span>{manager.formError}</span>
                </div>
              )}

              {/* IFSC Auto-Lookup */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  IFSC Code (Auto-fetches details)
                </label>
                <div style={bankStyles.posRelative}>
                  <Input
                    placeholder="e.g. HDFC0001234"
                    value={manager.ifsc}
                    onChange={(e: any) => manager.handleIfscLookup(e.target.value)}
                    maxLength={11}
                    style={bankStyles.mobileInputMono}
                  />
                  <div style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.75rem',
                  }}>
                    {manager.ifscLoading && <Loader2 size={16} className="animate-spin" color="#2563eb" />}
                    {manager.ifscVerified && (
                      <span style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}>
                        <CheckCircle size={14} />
                      </span>
                    )}
                  </div>
                </div>
                {manager.ifscError && (
                  <span style={{ fontSize: '0.7rem', color: '#dc2626', marginTop: '0.25rem', display: 'block' }}>
                    {manager.ifscError}
                  </span>
                )}
              </div>

              {/* Bank Name */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  Bank Name *
                </label>
                <Input
                  placeholder="e.g. HDFC Bank"
                  value={manager.bankName}
                  onChange={(e: any) => manager.setBankName(e.target.value)}
                  style={bankStyles.mobileInput}
                />
              </div>

              {/* Branch Name */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  Branch Name
                </label>
                <Input
                  placeholder="e.g. Connaught Place"
                  value={manager.branchName}
                  onChange={(e: any) => manager.setBranchName(e.target.value)}
                  style={bankStyles.mobileInput}
                />
              </div>

              {/* Account Number */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  Account Number *
                </label>
                <Input
                  placeholder="e.g. 50200012345678"
                  value={manager.accountNumber}
                  onChange={(e: any) => manager.setAccountNumber(e.target.value)}
                  style={bankStyles.mobileInputMono}
                />
              </div>

              {/* Account Type */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  Account Type
                </label>
                <Select
                  value={manager.accountType}
                  onChange={(val: any) => manager.setAccountType(val)}
                  options={ACCOUNT_TYPE_OPTIONS}
                />
              </div>

              {/* Account Holder Name */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  Account Holder Name
                </label>
                <Input
                  placeholder="e.g. Apex Enterprises"
                  value={manager.accountHolder}
                  onChange={(e: any) => manager.setAccountHolder(e.target.value)}
                  style={bankStyles.mobileInput}
                />
              </div>

              {/* UPI ID */}
              <div>
                <label style={bankStyles.mobileLabelBlock}>
                  UPI ID (Optional)
                </label>
                <Input
                  placeholder="e.g. apex@okhdfcbank"
                  value={manager.upiId}
                  onChange={(e: any) => manager.setUpiId(e.target.value)}
                  style={bankStyles.mobileInput}
                />
              </div>

              {/* Primary Checkbox */}
              <label style={bankStyles.mobileCheckboxLabel}>
                <input
                  type="checkbox"
                  checked={manager.isPrimary}
                  onChange={(e) => manager.setIsPrimary(e.target.checked)}
                  style={bankStyles.mobileCheckboxInput}
                />
                <span>Set as primary account</span>
              </label>
            </div>

            {/* Sheet Footer */}
            <div style={bankStyles.mobileSheetFooter}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => manager.setIsModalOpen(false)}
                disabled={manager.actionLoading}
                style={bankStyles.mobileFooterBtn}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={manager.handleSaveModal}
                disabled={manager.actionLoading}
                style={bankStyles.mobileFooterBtn}
              >
                {manager.actionLoading ? 'Saving...' : manager.editingIndex !== null ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
