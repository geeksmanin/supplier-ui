import { useState, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface BankAccountItem {
  id?: string;
  bank_name: string;
  account_holder_name?: string;
  account_holder?: string;
  account_number: string;
  ifsc_code?: string;
  ifsc?: string;
  branch_name?: string;
  account_type?: 'Current' | 'Savings' | 'Cash Credit' | 'Overdraft' | string;
  upi_id?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface BankAccountSectionProps {
  // Mode 1: Controlled Form Mode (inside create/edit pages)
  accounts?: BankAccountItem[];
  onChange?: (accounts: BankAccountItem[]) => void;

  // Mode 2: Direct 360 Workspace Mode (inside Organisation 360 / Contact 360)
  entityType?: 'ORGANISATION' | 'CONTACT';
  entityId?: string;
  readonly?: boolean;

  // Contextual helper
  defaultAccountHolderName?: string;
}

export const ACCOUNT_TYPE_OPTIONS = [
  { value: 'Current', label: 'Current Account' },
  { value: 'Savings', label: 'Savings Account' },
  { value: 'Cash Credit', label: 'Cash Credit (CC)' },
  { value: 'Overdraft', label: 'Overdraft (OD)' },
];

export function useBankAccountManager({
  accounts: formAccounts,
  onChange,
  entityType,
  entityId,
  defaultAccountHolderName = '',
}: BankAccountSectionProps) {
  const isDirectApiMode = Boolean(entityType && entityId);

  // Local state for direct API mode
  const [apiAccounts, setApiAccounts] = useState<BankAccountItem[]>([]);
  const [loading, setLoading] = useState<boolean>(isDirectApiMode);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Modal / Drawer state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form inputs
  const [bankName, setBankName] = useState('');
  const [accountHolder, setAccountHolder] = useState(defaultAccountHolderName);
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountType, setAccountType] = useState('Current');
  const [upiId, setUpiId] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);

  // IFSC verification state
  const [ifscLoading, setIfscLoading] = useState(false);
  const [ifscVerified, setIfscVerified] = useState(false);
  const [ifscError, setIfscError] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Effective accounts list
  const activeAccounts: BankAccountItem[] = isDirectApiMode ? apiAccounts : (formAccounts || []);

  const getEndpointPrefix = () => {
    if (entityType === 'ORGANISATION') {
      return `/contacts/organisations/${entityId}/bank-accounts`;
    }
    return `/contacts/contacts/${entityId}/bank-accounts`;
  };

  const fetchApiAccounts = async () => {
    if (!isDirectApiMode) return;
    try {
      setLoading(true);
      const res = await apiClient.get(getEndpointPrefix());
      if (res?.data?.data) {
        setApiAccounts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch bank accounts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isDirectApiMode) {
      fetchApiAccounts();
    }
  }, [entityType, entityId]);

  // IFSC Lookup via Razorpay API
  const handleIfscLookup = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    setIfsc(cleanCode);
    setIfscError('');
    setIfscVerified(false);

    if (cleanCode.length === 11) {
      setIfscLoading(true);
      try {
        const resp = await fetch(`https://ifsc.razorpay.com/${cleanCode}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data.BANK) setBankName(data.BANK);
          if (data.BRANCH) setBranchName(data.BRANCH);
          setIfscVerified(true);
        } else {
          setIfscError('IFSC not found or invalid');
        }
      } catch (err) {
        setIfscError('Failed to fetch IFSC details');
      } finally {
        setIfscLoading(false);
      }
    }
  };

  const resetModal = () => {
    setBankName('');
    setAccountHolder(defaultAccountHolderName);
    setAccountNumber('');
    setIfsc('');
    setBranchName('');
    setAccountType('Current');
    setUpiId('');
    setIsPrimary(activeAccounts.length === 0);
    setIfscVerified(false);
    setIfscError('');
    setFormError('');
    setEditingIndex(null);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetModal();
    setIsModalOpen(true);
  };

  const openEditModal = (acc: BankAccountItem, index: number) => {
    setEditingIndex(index);
    setEditingId(acc.id || null);
    setBankName(acc.bank_name || '');
    setAccountHolder(acc.account_holder_name || acc.account_holder || defaultAccountHolderName);
    setAccountNumber(acc.account_number || '');
    const code = acc.ifsc_code || acc.ifsc || '';
    setIfsc(code);
    if (code.length === 11) setIfscVerified(true);
    setBranchName(acc.branch_name || '');
    setAccountType(acc.account_type || 'Current');
    setUpiId(acc.upi_id || '');
    setIsPrimary(Boolean(acc.is_primary));
    setIfscError('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSaveModal = async () => {
    if (!bankName.trim()) {
      setFormError('Bank name is required');
      return;
    }
    if (!accountNumber.trim()) {
      setFormError('Account number is required');
      return;
    }
    const cleanIfsc = ifsc.trim().toUpperCase();
    if (cleanIfsc && cleanIfsc.length !== 11) {
      setFormError('IFSC code must be 11 characters (e.g. HDFC0001234)');
      return;
    }

    const payload: BankAccountItem = {
      bank_name: bankName.trim(),
      account_holder_name: accountHolder.trim() || defaultAccountHolderName,
      account_holder: accountHolder.trim() || defaultAccountHolderName,
      account_number: accountNumber.trim(),
      ifsc_code: cleanIfsc,
      ifsc: cleanIfsc,
      branch_name: branchName.trim(),
      account_type: accountType,
      upi_id: upiId.trim(),
      is_primary: isPrimary || activeAccounts.length === 0,
      is_active: true,
    };

    if (isDirectApiMode) {
      try {
        setActionLoading(true);
        if (editingId) {
          await apiClient.put(`${getEndpointPrefix()}/${editingId}`, payload);
        } else {
          await apiClient.post(getEndpointPrefix(), payload);
        }
        await fetchApiAccounts();
        setIsModalOpen(false);
      } catch (err: any) {
        setFormError(err?.response?.data?.message || err.message || 'Failed to save bank account');
      } finally {
        setActionLoading(false);
      }
    } else {
      // In-memory form mode
      let updated: BankAccountItem[];
      if (editingIndex !== null) {
        updated = [...activeAccounts];
        if (payload.is_primary) {
          updated = updated.map((a, idx) => ({ ...a, is_primary: idx === editingIndex }));
        }
        updated[editingIndex] = { ...updated[editingIndex], ...payload };
      } else {
        if (payload.is_primary) {
          updated = activeAccounts.map(a => ({ ...a, is_primary: false }));
        } else {
          updated = [...activeAccounts];
        }
        updated.push(payload);
      }
      onChange?.(updated);
      setIsModalOpen(false);
    }
  };

  const handleDelete = async (index: number, id?: string) => {
    if (isDirectApiMode && id) {
      try {
        setActionLoading(true);
        await apiClient.delete(`${getEndpointPrefix()}/${id}`);
        await fetchApiAccounts();
      } catch (err: any) {
        console.error('Failed to delete bank account:', err);
      } finally {
        setActionLoading(false);
      }
    } else {
      const updated = activeAccounts.filter((_, idx) => idx !== index);
      if (activeAccounts[index]?.is_primary && updated.length > 0) {
        updated[0].is_primary = true;
      }
      onChange?.(updated);
    }
  };

  const handleSetPrimary = async (index: number, id?: string) => {
    if (isDirectApiMode && id) {
      try {
        setActionLoading(true);
        await apiClient.patch(`${getEndpointPrefix()}/${id}/set-primary`);
        await fetchApiAccounts();
      } catch (err: any) {
        console.error('Failed to set primary bank account:', err);
      } finally {
        setActionLoading(false);
      }
    } else {
      const updated = activeAccounts.map((a, idx) => ({
        ...a,
        is_primary: idx === index,
      }));
      onChange?.(updated);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return {
    activeAccounts,
    loading,
    actionLoading,
    isModalOpen,
    setIsModalOpen,
    editingIndex,
    bankName,
    setBankName,
    accountHolder,
    setAccountHolder,
    accountNumber,
    setAccountNumber,
    ifsc,
    handleIfscLookup,
    branchName,
    setBranchName,
    accountType,
    setAccountType,
    upiId,
    setUpiId,
    isPrimary,
    setIsPrimary,
    ifscLoading,
    ifscVerified,
    ifscError,
    formError,
    copiedId,
    copyToClipboard,
    openAddModal,
    openEditModal,
    handleSaveModal,
    handleDelete,
    handleSetPrimary,
  };
}

export type UseBankAccountManagerReturn = ReturnType<typeof useBankAccountManager>;
