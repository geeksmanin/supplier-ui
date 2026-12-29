import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { 
  VoucherLineItem, 
  VoucherPartyOption, 
  computeVoucherSummary,
  useBranch,
  useToast,
  useShortcutAction,
  useShortcutScope,
} from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { lookupHSNReference } from '@geeksman/catalogue';
import { organisationService } from '@geeksman/contacts';
import { usePurchaseAgent } from './usePurchaseAgent';
import { buildCreatePurchaseOrderPayload } from './usePurchaseOrders';
import { buildCreatePurchaseInvoicePayload } from './usePurchaseInvoices';

export interface UseQuickPurchaseDeskFormOptions {
  isOpen?: boolean;
  onSuccess: (newDoc: any) => void;
  onClose: () => void;
  initialMode?: 'PO' | 'INVOICE';
  defaultWarehouseId?: string;
}

export function useQuickPurchaseDeskForm({
  isOpen = false,
  onSuccess,
  onClose,
  initialMode = 'PO',
  defaultWarehouseId = '',
}: UseQuickPurchaseDeskFormOptions) {
  const { showToast } = useToast();
  const { activeBranchDetails } = useBranch();
  const { createQuickPO, createQuickInvoice } = usePurchaseAgent();
  const [mode, setMode] = useState<'PO' | 'INVOICE'>(initialMode);

  const companyGstin = useMemo(() => {
    return activeBranchDetails?.gstin || (typeof window !== 'undefined' ? (localStorage.getItem('company_gstin') || localStorage.getItem('branch_gstin') || '') : '');
  }, [activeBranchDetails?.gstin]);

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  // Form State
  const [selectedSupplier, setSelectedSupplier] = useState<VoucherPartyOption | null>(null);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [voucherDate, setVoucherDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [docNumber, setDocNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [expectedReceiptDate, setExpectedReceiptDate] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [warehouseId, setWarehouseId] = useState<string>(defaultWarehouseId);
  const [isSaving, setIsSaving] = useState(false);

  // Immediate Inline Payment State
  const [isImmediatePayment, setIsImmediatePayment] = useState<boolean>(false);
  const [paymentMode, setPaymentMode] = useState<string>('CASH');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [paymentAccountCode, setPaymentAccountCode] = useState<string>('CASH-DRAWER');

  // Financial adjustments
  const [documentDiscountAmount, setDocumentDiscountAmount] = useState<number>(0);
  const [documentDiscountPercent, setDocumentDiscountPercent] = useState<number>(0);
  const [shippingCharges, setShippingCharges] = useState<number>(0);
  const [otherCharges, setOtherCharges] = useState<number>(0);
  const [isRoundOffEnabled, setIsRoundOffEnabled] = useState<boolean>(true);

  // Summary
  const computedSummary = useMemo(() => {
    return computeVoucherSummary({
      items,
      party: selectedSupplier,
      companyGstin,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
      isRoundOffEnabled,
    });
  }, [items, selectedSupplier, companyGstin, documentDiscountAmount, documentDiscountPercent, shippingCharges, otherCharges, isRoundOffEnabled]);

  const handleAddItem = useCallback((item: VoucherLineItem) => {
    setItems((prev) => {
      const hasSerials = Boolean(item.is_serial_tracking_enabled || (Array.isArray(item.serial_numbers) && item.serial_numbers.length > 0));
      const idx = hasSerials ? -1 : prev.findIndex((p) => p.variant_id === item.variant_id && p.batch_code === item.batch_code);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: copy[idx].quantity + item.quantity,
          line_total: (copy[idx].quantity + item.quantity) * copy[idx].unit_price,
        };
        return copy;
      }
      return [...prev, item];
    });
  }, []);

  const handleUpdateItem = useCallback((idx: number, item: VoucherLineItem) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[idx] = item;
      return copy;
    });
  }, []);

  const handleRemoveItem = useCallback((idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleClearForm = useCallback(() => {
    setSelectedSupplier(null);
    setItems([]);
    setDocNumber('');
    setNotes('');
    setExpectedReceiptDate('');
    setDueDate('');
    setDocumentDiscountAmount(0);
    setDocumentDiscountPercent(0);
    setShippingCharges(0);
    setOtherCharges(0);
  }, []);

  const searchVariants = useCallback(async (query: string) => {
    try {
      const res = await fetchCatalogueVariants({ search: query, limit: 30, is_active: true });
      const data = res?.data || res || [];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }, []);

  const handleSearchSuppliers = useCallback(async (query: string): Promise<VoucherPartyOption[]> => {
    try {
      const orgs = await organisationService.searchOrganisations(
        query,
        { organisationType: 'supplier', status: 'ACTIVE' },
        50
      );
      return (orgs || []).map((o: any) => ({
        value: String(o.id),
        label: o.name || o.display_name || o.trade_name || `Supplier #${o.id}`,
        gstin: o.gstin || o.tax_number || '',
        meta: {
          billing_address: o.addresses?.[0] ? `${o.addresses[0].address_line1 || ''}, ${o.addresses[0].city || ''}` : '',
        },
      }));
    } catch {
      return [];
    }
  }, []);

  const handleSave = async () => {
    if (!selectedSupplier) {
      showToast({ title: 'Validation Error', message: 'Please select a supplier', type: 'error' });
      return;
    }
    if (items.length === 0) {
      showToast({ title: 'Validation Error', message: 'Please add at least one line item', type: 'error' });
      return;
    }
    if (mode === 'INVOICE' && !docNumber.trim()) {
      showToast({ title: 'Validation Error', message: 'Please enter the Supplier Bill / Invoice Number', type: 'error' });
      return;
    }

    setIsSaving(true);
    try {
      if (mode === 'PO') {
        const payload = buildCreatePurchaseOrderPayload({
          supplierId: selectedSupplier.value,
          supplierName: selectedSupplier.label,
          poNumber: docNumber,
          orderDate: voucherDate,
          expectedReceiptDate: expectedReceiptDate,
          warehouseId: warehouseId,
          notes: notes,
          subtotal: computedSummary.subtotal,
          discountAmount: computedSummary.documentDiscountTotal,
          taxAmount: computedSummary.tax_total,
          shippingAmount: shippingCharges,
          otherCharges,
          roundingAmount: computedSummary.round_off,
          totalAmount: computedSummary.grand_total,
          items,
        });
        const created = await createQuickPO(payload);
        onSuccess(created);
      } else {
        const immediatePayment = (isImmediatePayment && paidAmount > 0) ? {
          payment_mode: paymentMode,
          paid_amount: paidAmount,
          account_code: paymentAccountCode || undefined,
          notes: notes || undefined,
        } : undefined;

        const payload = buildCreatePurchaseInvoicePayload({
          supplierId: selectedSupplier.value,
          supplierName: selectedSupplier.label,
          vendorInvoiceNumber: docNumber ? docNumber.trim() : '',
          invoiceDate: voucherDate,
          dueDate: dueDate,
          warehouseId: warehouseId,
          notes: notes,
          discountAmount: computedSummary.documentDiscountTotal,
          taxAmount: computedSummary.tax_total,
          shippingAmount: shippingCharges,
          otherCharges,
          roundingAmount: computedSummary.round_off,
          immediatePayment,
          autoConfirm: true,
          metadata: {
            post_stock_entry: true,
            post_ledger_entry: true,
          },
          items,
        });
        const created = await createQuickInvoice(payload);
        onSuccess(created);
      }
    } catch {
      // Error toast is handled inside createQuickPO / createQuickInvoice
    } finally {
      setIsSaving(false);
    }
  };

  return {
    mode,
    setMode,
    selectedSupplier,
    setSelectedSupplier,
    items,
    setItems,
    voucherDate,
    setVoucherDate,
    docNumber,
    setDocNumber,
    notes,
    setNotes,
    expectedReceiptDate,
    setExpectedReceiptDate,
    dueDate,
    setDueDate,
    warehouseId,
    setWarehouseId,
    isImmediatePayment,
    setIsImmediatePayment,
    paymentMode,
    setPaymentMode,
    paidAmount,
    setPaidAmount,
    paymentAccountCode,
    setPaymentAccountCode,
    isSaving,
    documentDiscountAmount,
    setDocumentDiscountAmount,
    documentDiscountPercent,
    setDocumentDiscountPercent,
    shippingCharges,
    setShippingCharges,
    otherCharges,
    setOtherCharges,
    isRoundOffEnabled,
    setIsRoundOffEnabled,
    computedSummary,
    companyGstin,
    handleAddItem,
    handleUpdateItem,
    handleRemoveItem,
    handleClearForm,
    searchVariants,
    handleSearchSuppliers,
    handleSave,
    resolveTaxRate: async (rawProduct: any): Promise<number> => {
      const hsn = rawProduct.hsn || rawProduct.hsn_code || rawProduct.product?.hsn || rawProduct.product?.hsn_code;
      if (hsn) {
        const rec = await lookupHSNReference(hsn);
        if (rec && typeof rec.igst === 'number') {
          return rec.igst;
        }
      }
      return 0;
    },
    ...useQuickDeskSearchAndShortcuts(isOpen, onClose, searchVariants),
  };
}

function useQuickDeskSearchAndShortcuts(
  isOpen: boolean,
  onClose: () => void,
  searchVariants: (q: string) => Promise<any[]>
) {
  const [itemQuery, setItemQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!itemQuery.trim()) {
      setSearchResults([]);
      setIsDropdownOpen(false);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchVariants(itemQuery.trim());
        setSearchResults(results);
        setIsDropdownOpen(true);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [itemQuery, searchVariants]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useShortcutScope('modal:quick-purchase-desk', isOpen);
  useShortcutAction('modal.quick_purchase_desk.close', onClose, {
    scope: 'modal:quick-purchase-desk',
    defaultShortcut: 'escape',
    label: 'Close Quick Purchase Desk',
    allowInInput: true,
    enabled: isOpen,
  });

  return {
    itemQuery,
    setItemQuery,
    searchResults,
    setSearchResults,
    isSearching,
    isDropdownOpen,
    setIsDropdownOpen,
    searchWrapRef,
  };
}
