import React, { useState, useEffect, useRef } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useShortcutAction, useShortcutScope } from '../../shortcuts';
import type { VoucherParkedBillsModalProps } from './VoucherParkedBillsModal.types';
import { VoucherParkedBillsModalDesktop } from './VoucherParkedBillsModal.desktop';
import { VoucherParkedBillsModalMobile } from './VoucherParkedBillsModal.mobile';

export type { VoucherParkedBillsModalProps } from './VoucherParkedBillsModal.types';

export const VoucherParkedBillsModal: React.FC<VoucherParkedBillsModalProps> = ({
  isOpen,
  onClose,
  parkedBills,
  onRecallBill,
  onDeleteBill,
  voucherTitle = 'Document',
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredBills = parkedBills.filter((bill) => {
    const q = searchFilter.toLowerCase();
    const partyName = bill.party?.label?.toLowerCase() || '';
    const label = bill.label?.toLowerCase() || '';
    return partyName.includes(q) || label.includes(q);
  });

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      setSearchFilter('');
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedIndex >= filteredBills.length && filteredBills.length > 0) {
      setSelectedIndex(filteredBills.length - 1);
    }
  }, [filteredBills.length, selectedIndex]);

  useShortcutScope('modal:parked-bills', isOpen);
  useShortcutAction('modal.parked_bills.close', onClose, {
    scope: 'modal:parked-bills',
    defaultShortcut: 'escape',
    label: 'Close Parked Bills',
    allowInInput: true,
    enabled: isOpen,
  });
  useShortcutAction(
    'modal.parked_bills.next',
    () => setSelectedIndex((prev) => (prev < filteredBills.length - 1 ? prev + 1 : prev)),
    { scope: 'modal:parked-bills', defaultShortcut: 'arrowdown', label: 'Next Parked Bill', allowInInput: true, allowRepeat: true, enabled: isOpen }
  );
  useShortcutAction(
    'modal.parked_bills.prev',
    () => setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0)),
    { scope: 'modal:parked-bills', defaultShortcut: 'arrowup', label: 'Previous Parked Bill', allowInInput: true, allowRepeat: true, enabled: isOpen }
  );
  useShortcutAction(
    'modal.parked_bills.recall',
    () => {
      const highlighted = filteredBills[selectedIndex];
      if (!highlighted) return false;
      onRecallBill(highlighted.id);
      onClose();
    },
    { scope: 'modal:parked-bills', defaultShortcut: 'enter', label: 'Recall Parked Bill', allowInInput: true, enabled: isOpen }
  );
  useShortcutAction(
    'modal.parked_bills.delete',
    () => {
      const highlighted = filteredBills[selectedIndex];
      if (!highlighted) return false;
      onDeleteBill(highlighted.id);
    },
    { scope: 'modal:parked-bills', defaultShortcut: 'delete', label: 'Delete Parked Bill', allowInInput: false, enabled: isOpen }
  );

  if (!isOpen) return null;

  const View = isDesktop ? VoucherParkedBillsModalDesktop : VoucherParkedBillsModalMobile;
  return (
    <View
      onClose={onClose}
      voucherTitle={voucherTitle}
      searchFilter={searchFilter}
      setSearchFilter={setSearchFilter}
      searchInputRef={searchInputRef}
      filteredBills={filteredBills}
      selectedIndex={selectedIndex}
      setSelectedIndex={setSelectedIndex}
      onRecallBill={onRecallBill}
      onDeleteBill={onDeleteBill}
    />
  );
};
