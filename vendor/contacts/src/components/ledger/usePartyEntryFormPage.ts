import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useFormDraft, useToast } from '@geeksman/core-ui';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import {
  VOUCHER_TYPE_OPTIONS,
  type PartyEntryType,
  type PartyVoucherType,
} from './partyLedger.types';

export type PartyEntryFormMode = 'entry' | 'opening-balance';

export interface PartyEntryFormState {
  mode: PartyEntryFormMode;
  organisation_id: string;
  voucher_type: PartyVoucherType;
  entry_type: PartyEntryType;
  amount: string;
  transaction_date: string;
  reference: string;
  contra_account: string;
  branch_code: string;
  narration: string;
}

function buildInitialState(mode: PartyEntryFormMode, orgId: string): PartyEntryFormState {
  const today = new Date().toISOString().split('T')[0];
  return {
    mode,
    organisation_id: orgId,
    voucher_type: mode === 'opening-balance' ? 'OPENING_BALANCE' : 'SALES_INVOICE',
    entry_type: 'DEBIT',
    amount: '',
    transaction_date: today,
    reference: '',
    contra_account: mode === 'opening-balance' ? 'OPENING_BALANCE' : 'SALES',
    branch_code: '',
    narration: '',
  };
}

export function usePartyEntryFormPage(initialMode: PartyEntryFormMode = 'entry') {
  const { organisationId: routeOrgId = '' } = useParams<{ organisationId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { submitting, postVoucherEntry, postOpeningBalance } = usePartyLedger();

  const prefilledOrgId = routeOrgId || searchParams.get('organisation_id') || '';
  const returnQuery = searchParams.get('returnQuery') || '';

  const [formData, setFormData] = useState<PartyEntryFormState>(() =>
    buildInitialState(initialMode, prefilledOrgId)
  );

  useEffect(() => {
    if (prefilledOrgId && !formData.organisation_id) {
      setFormData((prev) => ({ ...prev, organisation_id: prefilledOrgId }));
    }
  }, [prefilledOrgId]);

  const draft = useFormDraft<PartyEntryFormState>({
    formKey:
      initialMode === 'opening-balance'
        ? `contacts-party-opening-balance-${prefilledOrgId || 'new'}`
        : 'contacts-party-ledger-entry-new',
    formData,
    isEdit: false,
    onRestore: (restored) => {
      setFormData((prev) => ({
        ...prev,
        ...restored,
        organisation_id: restored.organisation_id || prev.organisation_id,
      }));
    },
  });

  const updateField = useCallback(
    <K extends keyof PartyEntryFormState>(key: K, value: PartyEntryFormState[K]) => {
      setFormData((prev) => {
        const next = { ...prev, [key]: value };
        if (key === 'mode') {
          if (value === 'opening-balance') {
            next.voucher_type = 'OPENING_BALANCE';
            next.contra_account = 'OPENING_BALANCE';
          } else if (prev.voucher_type === 'OPENING_BALANCE') {
            next.voucher_type = 'SALES_INVOICE';
            next.entry_type = 'DEBIT';
            next.contra_account = 'SALES';
          }
        }
        if (key === 'voucher_type') {
          const meta = VOUCHER_TYPE_OPTIONS.find((o) => o.value === value);
          if (meta) {
            next.entry_type = meta.defaultDirection;
            next.contra_account = meta.defaultContra;
          }
        }
        return next;
      });
    },
    []
  );

  const handleReset = useCallback(async () => {
    setFormData(buildInitialState(initialMode, prefilledOrgId));
    await draft.handleClearDraft();
  }, [initialMode, prefilledOrgId, draft]);

  const handleCancel = useCallback(() => {
    if (formData.organisation_id) {
      navigate(`/contacts/party-ledgers/${encodeURIComponent(formData.organisation_id)}`);
      return;
    }
    navigate(`/contacts/party-ledgers${returnQuery ? `?${returnQuery}` : ''}`);
  }, [navigate, formData.organisation_id, returnQuery]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const orgId = formData.organisation_id.trim();
      const amountNum = Number(formData.amount);
      if (!orgId) {
        showToast('Please select a Party (Organisation)', 'error');
        return;
      }
      if (!Number.isFinite(amountNum) || amountNum <= 0) {
        showToast('Please enter a valid positive amount', 'error');
        return;
      }

      if (formData.mode === 'opening-balance') {
        const res = await postOpeningBalance(orgId, {
          entry_type: formData.entry_type,
          amount: amountNum,
          transaction_date: formData.transaction_date || undefined,
          reference: formData.reference.trim() || undefined,
          narration: formData.narration.trim() || undefined,
        });
        if (res) {
          await draft.handleClearDraft();
          navigate(`/contacts/party-ledgers/${encodeURIComponent(orgId)}`);
        }
        return;
      }

      const res = await postVoucherEntry(orgId, {
        organisation_id: orgId,
        voucher_type: formData.voucher_type,
        entry_type: formData.entry_type,
        amount: amountNum,
        transaction_date: formData.transaction_date || undefined,
        reference: formData.reference.trim() || undefined,
        contra_account: formData.contra_account.trim() || undefined,
        branch_code: formData.branch_code.trim() || undefined,
        narration: formData.narration.trim() || undefined,
      });
      if (res) {
        await draft.handleClearDraft();
        navigate(`/contacts/party-ledgers/${encodeURIComponent(orgId)}`);
      }
    },
    [formData, showToast, postOpeningBalance, postVoucherEntry, draft, navigate]
  );

  return {
    formData,
    submitting,
    prefilledOrgId,
    draft,
    updateField,
    handleReset,
    handleCancel,
    handleSubmit,
  };
}

export type PartyEntryFormViewProps = ReturnType<typeof usePartyEntryFormPage>;
