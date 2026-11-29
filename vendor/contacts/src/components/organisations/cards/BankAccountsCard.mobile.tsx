import React, { useState } from 'react';
import { CreditCard, Plus, Check, X, Copy } from 'lucide-react';
import { BankAccountsCardProps, BankAccountItemData } from './types';
import './ProfileAgentCards.css';

export const BankAccountsCardMobile: React.FC<BankAccountsCardProps> = ({
  organisationId,
  accounts = [],
  onAccountSaved,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [branch, setBranch] = useState('');
  const [accountType, setAccountType] = useState<'CURRENT' | 'SAVINGS'>('CURRENT');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const maskAccount = (num: string) => {
    if (!num) return '••••';
    const trimmed = num.trim();
    if (trimmed.length <= 4) return trimmed;
    return '•••• •••• ' + trimmed.slice(-4);
  };

  const handleSave = () => {
    if (!bankName.trim() || !accountNumber.trim() || !ifsc.trim()) return;
    const newAcc: BankAccountItemData = {
      organisation_id: organisationId,
      bank_name: bankName.trim(),
      account_number: accountNumber.trim(),
      ifsc_code: ifsc.trim().toUpperCase(),
      branch_name: branch.trim(),
      account_type: accountType,
      is_primary: accounts.length === 0,
    };
    if (onAccountSaved) {
      onAccountSaved(newAcc);
    }
    setBankName('');
    setAccountNumber('');
    setIfsc('');
    setBranch('');
    setIsAdding(false);
  };

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '10px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-bank"
            style={{ width: '40px', height: '40px', borderRadius: '10px' }}
          >
            <CreditCard size={20} />
          </div>
          <div>
            <h5 className="profile-card-title" style={{ fontSize: '15px' }}>
              Bank Accounts ({accounts.length})
            </h5>
            <span className="profile-card-subtitle">Settlement accounts</span>
          </div>
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="profile-card-btn-action"
            style={{ minHeight: '44px', padding: '0 8px', fontSize: '13px' }}
          >
            <Plus size={15} /> Add
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {accounts.map((acc, idx) => {
          const itemKey = acc.id || String(idx);
          return (
            <div key={itemKey} className="profile-card-item-box" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span className="profile-card-addr-title" style={{ fontSize: '14px' }}>
                  {acc.bank_name}
                </span>
                <span className="profile-card-badge-pill profile-card-badge-billing">
                  {acc.account_type || 'CURRENT'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0' }}>
                <div className="profile-card-bank-acc-mono" style={{ fontSize: '14px' }}>
                  {maskAccount(acc.account_number)}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(`acc-${itemKey}`, acc.account_number)}
                  className="profile-card-btn-action profile-card-copy-btn"
                  style={{ minHeight: '36px', padding: '0 6px' }}
                >
                  <Copy size={14} />
                  {copiedKey === `acc-${itemKey}` && <span className="profile-card-copied-text">Copied</span>}
                </button>
              </div>
              <div className="profile-card-addr-sub" style={{ display: 'flex', gap: '8px', fontSize: '12px' }}>
                <span>
                  IFSC: <strong style={{ fontFamily: 'monospace' }}>{acc.ifsc_code}</strong>
                </span>
                {acc.branch_name && <span>• {acc.branch_name}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' }}>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Bank Name (e.g. HDFC Bank) *"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Account Number *"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="IFSC Code *"
              value={ifsc}
              maxLength={11}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              className="profile-card-input profile-card-input-mobile"
              style={{ textTransform: 'uppercase' }}
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Branch Name"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>

          <div className="profile-card-toggle-group">
            <button
              type="button"
              onClick={() => setAccountType('CURRENT')}
              className={`profile-card-toggle-btn profile-card-toggle-btn-mobile ${
                accountType === 'CURRENT' ? 'active' : ''
              }`}
            >
              Current Account
            </button>
            <button
              type="button"
              onClick={() => setAccountType('SAVINGS')}
              className={`profile-card-toggle-btn profile-card-toggle-btn-mobile ${
                accountType === 'SAVINGS' ? 'active' : ''
              }`}
            >
              Savings Account
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <X size={15} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!bankName.trim() || !accountNumber.trim() || !ifsc.trim()}
              className="profile-card-btn-save profile-card-btn-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Check size={15} /> Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

