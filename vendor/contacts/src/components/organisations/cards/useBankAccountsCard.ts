import React, { useState } from 'react';
import type { BankAccountsCardProps, BankAccountItemData } from './types';

export function useBankAccountsCard({
  organisationId,
  accounts = [],
  onAccountSaved,
}: BankAccountsCardProps) {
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

  return {
    isAdding,
    setIsAdding,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    ifsc,
    setIfsc,
    branch,
    setBranch,
    accountType,
    setAccountType,
    copiedKey,
    setCopiedKey,
    maskAccount,
    handleSave,
    handleKeyDown,
    handleCopy,
  };
}

export type UseBankAccountsCardReturn = ReturnType<typeof useBankAccountsCard>;
