import { RefObject } from 'react';
import { useShortcutAction, useShortcutScope } from '../../shortcuts';

interface UseVoucherKeyboardProps {
  partyInputRef?: RefObject<HTMLInputElement | HTMLElement | null>;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  discountInputRef?: RefObject<HTMLInputElement | null>;
  freightInputRef?: RefObject<HTMLInputElement | null>;
  tableRef?: RefObject<HTMLDivElement | null>;
  isStepperOpen?: boolean;
  isDrawerOpen?: boolean;
  isModalOpen?: boolean;
  isSearchOpen?: boolean;
  itemsCount: number;
  focusedRowIndex: number | null;
  setFocusedRowIndex: (idx: number | null | ((prev: number | null) => number | null)) => void;
  onFocusParty?: () => void;
  onFocusSearch?: () => void;
  onFocusDiscount?: () => void;
  onFocusFreight?: () => void;
  onToggleDrawer?: () => void;
  onParkBill?: () => void;
  onRecallBillModal?: () => void;
  onSubmit?: () => void;
  onEditRow?: (index: number) => void;
  onDeleteRow?: (index: number) => void;
  onCloseStepper?: () => void;
  onCloseDrawer?: () => void;
  onCreateProduct?: () => void;
  onCancel?: () => void;
}

export const useVoucherKeyboard = ({
  partyInputRef,
  searchInputRef,
  discountInputRef,
  freightInputRef,
  isStepperOpen = false,
  isDrawerOpen = false,
  isModalOpen = false,
  isSearchOpen = false,
  itemsCount,
  focusedRowIndex,
  setFocusedRowIndex,
  onFocusParty,
  onFocusSearch,
  onFocusDiscount,
  onFocusFreight,
  onToggleDrawer,
  onParkBill,
  onRecallBillModal,
  onSubmit,
  onEditRow,
  onDeleteRow,
  onCloseStepper,
  onCloseDrawer,
  onCreateProduct,
  onCancel,
}: UseVoucherKeyboardProps) => {
  const active = !isModalOpen;
  useShortcutScope('voucher', active);

  const focusParty = () => {
    if (onFocusParty) onFocusParty();
    else partyInputRef?.current?.focus();
  };

  useShortcutAction('voucher.focus_party', focusParty, {
    scope: 'voucher',
    defaultShortcut: 'f2',
    label: 'Focus Party',
    category: 'Voucher',
    allowInInput: true,
    enabled: active,
  });

  useShortcutAction('voucher.focus_party_alt', focusParty, {
    scope: 'voucher',
    defaultShortcut: 'alt+c',
    label: 'Focus Party (Alt+C)',
    category: 'Voucher',
    allowInInput: true,
    enabled: active,
  });

  useShortcutAction(
    'voucher.create_product',
    onCreateProduct ? () => onCreateProduct() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'alt+n',
      label: 'New Product',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.toggle_drawer',
    onToggleDrawer ? () => onToggleDrawer() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'f3',
      label: 'Toggle Details Drawer',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.focus_search',
    () => {
      if (onFocusSearch) onFocusSearch();
      else searchInputRef?.current?.focus();
      setFocusedRowIndex(null);
    },
    {
      scope: 'voucher',
      defaultShortcut: 'f4',
      label: 'Focus Product Search',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.park_bill',
    onParkBill ? () => onParkBill() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'f6',
      label: 'Park / Hold Bill',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.recall_bill',
    onRecallBillModal ? () => onRecallBillModal() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'f7',
      label: 'Recall Parked Bills',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.focus_discount',
    () => {
      if (onFocusDiscount) onFocusDiscount();
      else if (discountInputRef?.current) {
        discountInputRef.current.focus();
        discountInputRef.current.select();
      }
    },
    {
      scope: 'voucher',
      defaultShortcut: 'alt+d',
      label: 'Focus Discount',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.focus_freight',
    () => {
      if (onFocusFreight) onFocusFreight();
      else if (freightInputRef?.current) {
        freightInputRef.current.focus();
        freightInputRef.current.select();
      }
    },
    {
      scope: 'voucher',
      defaultShortcut: 'alt+f',
      label: 'Focus Freight',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.submit_f10',
    onSubmit ? () => onSubmit() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'f10',
      label: 'Submit Voucher',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.submit_mod_enter',
    onSubmit ? () => onSubmit() : undefined,
    {
      scope: 'voucher',
      defaultShortcut: 'mod+enter',
      label: 'Submit Voucher (Ctrl/Cmd+Enter)',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.escape',
    () => {
      if (isStepperOpen) {
        onCloseStepper?.();
        searchInputRef?.current?.focus();
        return;
      }
      if (isDrawerOpen) {
        onCloseDrawer?.();
        searchInputRef?.current?.focus();
        return;
      }
      if (focusedRowIndex !== null) {
        setFocusedRowIndex(null);
        searchInputRef?.current?.focus();
        return;
      }
      if (!isSearchOpen && onCancel) {
        onCancel();
        return;
      }
      return false;
    },
    {
      scope: 'voucher',
      defaultShortcut: 'escape',
      label: 'Dismiss / Cancel Voucher',
      category: 'Voucher',
      allowInInput: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.row_down',
    () => {
      const isSearchFocused = document.activeElement === searchInputRef?.current;
      if (isSearchFocused && !isStepperOpen && !isSearchOpen) {
        const searchVal = searchInputRef?.current?.value || '';
        if (searchVal.trim() === '' && itemsCount > 0) {
          searchInputRef?.current?.blur();
          setFocusedRowIndex(0);
          return;
        }
      }
      if (focusedRowIndex !== null && !isStepperOpen && !isDrawerOpen) {
        setFocusedRowIndex((prev) => (prev !== null && prev < itemsCount - 1 ? prev + 1 : prev));
        return;
      }
      return false;
    },
    {
      scope: 'voucher',
      defaultShortcut: 'arrowdown',
      label: 'Next Voucher Row',
      allowInInput: true,
      allowRepeat: true,
      enabled: active,
    }
  );

  useShortcutAction(
    'voucher.row_up',
    () => {
      if (focusedRowIndex !== null && !isStepperOpen && !isDrawerOpen) {
        if (focusedRowIndex === 0) {
          setFocusedRowIndex(null);
          searchInputRef?.current?.focus();
        } else {
          setFocusedRowIndex((prev) => (prev !== null ? prev - 1 : 0));
        }
        return;
      }
      return false;
    },
    {
      scope: 'voucher',
      defaultShortcut: 'arrowup',
      label: 'Previous Voucher Row',
      allowInInput: true,
      allowRepeat: true,
      enabled: active,
    }
  );

  const editRowHandler = () => {
    if (focusedRowIndex !== null && !isStepperOpen && !isDrawerOpen) {
      onEditRow?.(focusedRowIndex);
      return;
    }
    return false;
  };

  useShortcutAction('voucher.row_edit_enter', editRowHandler, {
    scope: 'voucher',
    defaultShortcut: 'enter',
    label: 'Edit Focused Row',
    allowInInput: true,
    enabled: active && focusedRowIndex !== null,
  });

  useShortcutAction('voucher.row_edit_e', editRowHandler, {
    scope: 'voucher',
    defaultShortcut: 'e',
    label: 'Edit Focused Row (E)',
    allowInInput: false,
    enabled: active && focusedRowIndex !== null,
  });

  const deleteRowHandler = () => {
    if (focusedRowIndex !== null && !isStepperOpen && !isDrawerOpen) {
      onDeleteRow?.(focusedRowIndex);
      if (itemsCount <= 1) {
        setFocusedRowIndex(null);
        searchInputRef?.current?.focus();
      } else if (focusedRowIndex >= itemsCount - 1) {
        setFocusedRowIndex(itemsCount - 2);
      }
      return;
    }
    return false;
  };

  useShortcutAction('voucher.row_delete', deleteRowHandler, {
    scope: 'voucher',
    defaultShortcut: 'delete',
    label: 'Delete Focused Row',
    allowInInput: false,
    enabled: active && focusedRowIndex !== null,
  });

  useShortcutAction('voucher.row_backspace', deleteRowHandler, {
    scope: 'voucher',
    defaultShortcut: 'backspace',
    label: 'Delete Focused Row (Backspace)',
    allowInInput: false,
    enabled: active && focusedRowIndex !== null,
  });
};
