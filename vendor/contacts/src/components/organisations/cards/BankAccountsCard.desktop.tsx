import React, { useState } from 'react';
import { CreditCard, Plus, Check, X, Copy } from 'lucide-react';
import { BankAccountsCardProps, BankAccountItemData } from './types';
import './ProfileAgentCards.css';

export const BankAccountsCardDesktop: React.FC<BankAccountsCardProps> = ({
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
    }
  };

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="profile-card-container" onKeyDown={isAdding ? handleKeyDown : undefined}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap profile-card-icon-bank">
            <CreditCard size={18} />
          </div>
          <div>
            <h5 className="profile-card-title">Bank Accounts ({accounts.length})</h5>
            <span className="profile-card-subtitle">Settlement & payout accounts</span>
          </div>
        </div>

        {!isAdding && (
          <button type="button" onClick={() => setIsAdding(true)} className="profile-card-btn-action">
            <Plus size={14} /> Add Bank
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {accounts.map((acc, idx) => {
          const itemKey = acc.id || String(idx);
          return (
            <div key={itemKey} className="profile-card-item-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="profile-card-addr-title">{acc.bank_name}</span>
                <span className="profile-card-badge-pill profile-card-badge-billing">
                  {acc.account_type || 'CURRENT'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="profile-card-bank-acc-mono">
                  {maskAccount(acc.account_number)}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(`acc-${itemKey}`, acc.account_number)}
                  title="Copy account number"
                  className="profile-card-btn-action profile-card-copy-btn"
                >
                  <Copy size={12} />
                  {copiedKey === `acc-${itemKey}` && <span className="profile-card-copied-text">Copied</span>}
                </button>
              </div>
              <div className="profile-card-addr-sub" style={{ display: 'flex', gap: '8px' }}>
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
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f3f4f6' }}>
          <div style={{ marginBottom: '6px' }}>
            <input
              type="text"
              placeholder="Bank Name (e.g. HDFC Bank) *"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
          </div>
          <div className="profile-card-grid-2" style={{ marginBottom: '6px' }}>
            <input
              type="text"
              placeholder="Account Number *"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
            <input
              type="text"
              placeholder="IFSC Code *"
              value={ifsc}
              maxLength={11}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              className="profile-card-input profile-card-input-desktop"
              style={{ textTransform: 'uppercase' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '6px', marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="Branch Name"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setAccountType('CURRENT')}
                className={`profile-card-toggle-btn ${accountType === 'CURRENT' ? 'active' : ''}`}
              >
                Current
              </button>
              <button
                type="button"
                onClick={() => setAccountType('SAVINGS')}
                className={`profile-card-toggle-btn ${accountType === 'SAVINGS' ? 'active' : ''}`}
              >
                Savings
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
            >
              <X size={13} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!bankName.trim() || !accountNumber.trim() || !ifsc.trim()}
              className="profile-card-btn-save profile-card-btn-desktop"
            >
              <Check size={13} /> Link Bank
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

