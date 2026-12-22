import { useEffect, useRef } from 'react';
import type { VoucherPartyOption } from './FastVoucherEntryLayout.types';

export interface UseFastVoucherHeaderKeyboardOptions {
  enableSequentialKeyboardFlow: boolean;
  isEdit: boolean;
  selectedParty?: VoucherPartyOption | null;
  partyInputRef: React.RefObject<HTMLInputElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  setIsPartyDropdownOpen: (open: boolean) => void;
}

export function useFastVoucherHeaderKeyboard({
  enableSequentialKeyboardFlow,
  isEdit,
  selectedParty,
  partyInputRef,
  searchInputRef,
  setIsPartyDropdownOpen,
}: UseFastVoucherHeaderKeyboardOptions) {
  const entryDateInputRef = useRef<HTMLInputElement>(null);
  const voucherNumberInputRef = useRef<HTMLInputElement>(null);
  const voucherDateInputRef = useRef<HTMLInputElement>(null);
  const prevPartyValueRef = useRef<string | undefined>(selectedParty?.value);

  useEffect(() => {
    if (!enableSequentialKeyboardFlow || isEdit) return;
    const timer = setTimeout(() => {
      entryDateInputRef.current?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [enableSequentialKeyboardFlow, isEdit]);

  useEffect(() => {
    if (!enableSequentialKeyboardFlow) return;
    const nextVal = selectedParty?.value;
    if (nextVal && nextVal !== prevPartyValueRef.current) {
      prevPartyValueRef.current = nextVal;
      setTimeout(() => {
        voucherNumberInputRef.current?.focus();
      }, 40);
    } else if (!nextVal) {
      prevPartyValueRef.current = undefined;
    }
  }, [enableSequentialKeyboardFlow, selectedParty?.value]);

  const focusSupplierSearch = () => {
    if (partyInputRef.current) {
      setIsPartyDropdownOpen(true);
      partyInputRef.current.focus();
      return;
    }
    const orgInput = document.querySelector<HTMLInputElement>('.searchable-entity-select-input');
    if (orgInput) {
      orgInput.focus();
      orgInput.click();
    }
  };

  const handleEntryDateKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (enableSequentialKeyboardFlow && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (e.currentTarget.value) focusSupplierSearch();
    }
  };

  const handleBillNoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (enableSequentialKeyboardFlow && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      voucherDateInputRef.current?.focus();
    }
  };

  const handleInvDateKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (enableSequentialKeyboardFlow && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.currentTarget.value) return;
      searchInputRef.current?.focus();
      searchInputRef.current?.click();
    }
  };

  return {
    entryDateInputRef,
    voucherNumberInputRef,
    voucherDateInputRef,
    handleEntryDateKeyDown,
    handleBillNoKeyDown,
    handleInvDateKeyDown,
  };
}
