import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { QuickVariantCreateModal } from '@geeksman/catalogue';
import { useNavigate, useParams } from 'react-router-dom';
import {
  VoucherLineItem,
  VoucherPartyOption,
  VoucherPartyConfig,
  VoucherCatalogConfig,
  computeVoucherSummary,
  useToast,
  useBranch,
  useDocumentSeries,
  FastPaymentValue,
} from '@geeksman/core-ui';
import { organisationService, Organisation, useOrganisationBankAccounts } from '@geeksman/contacts';
import { useHsnTaxResolver } from '@geeksman/catalogue';
import { useVariantBatchPricing } from '@geeksman/pricing';
import { usePurchaseInvoices, buildCreatePurchaseInvoicePayload, ImmediatePaymentInput } from './usePurchaseInvoices';

export function usePurchaseInvoiceFastForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const { showToast } = useToast();
  const { createInvoice, updateInvoice, getInvoiceById, loading } = usePurchaseInvoices();
  const documentSeries = useDocumentSeries({ documentType: 'PURCHASE_INVOICE', enabled: !isEditMode });

  // Form State
  const [selectedSupplier, setSelectedSupplier] = useState<VoucherPartyOption | null>(null);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [invoiceDate, setInvoiceDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [entryDate, setEntryDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState<string>('');
  const [vendorInvoiceNumber, setVendorInvoiceNumber] = useState<string>('');
  const [expectedInvoiceAmount, setExpectedInvoiceAmount] = useState<string>('');
  const [invMismatchConfirm, setInvMismatchConfirm] = useState<{
    enteredAmount: number;
    calculatedTotal: number;
  } | null>(null);
  const [purchaseOrderId, setPurchaseOrderId] = useState<string>('');
  const [purchaseOrderNumber, setPurchaseOrderNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [status, setStatus] = useState<string>('DRAFT');
  const [autoConfirm, setAutoConfirm] = useState<boolean>(true);

  // Financial adjustments
  const [documentDiscountAmount, setDocumentDiscountAmount] = useState<number>(0);
  const [documentDiscountPercent, setDocumentDiscountPercent] = useState<number>(0);
  const [shippingCharges, setShippingCharges] = useState<number>(0);
  const [otherCharges, setOtherCharges] = useState<number>(0);
  const [isRoundOffEnabled, setIsRoundOffEnabled] = useState<boolean>(true);
  const [immediatePayment, setImmediatePayment] = useState<FastPaymentValue | null>(null);

  const { activeBranchDetails } = useBranch();
  const { bankAccounts: branchBankAccounts, loading: branchBanksLoading } = useOrganisationBankAccounts(
    activeBranchDetails?.organisation_id
  );
  const { bankAccounts: supplierBankAccounts, loading: supplierBanksLoading } = useOrganisationBankAccounts(
    selectedSupplier?.value
  );

  // Load existing invoice in edit mode
  useEffect(() => {
    if (isEditMode && id) {
      getInvoiceById(id).then((inv) => {
        if (!inv) return;
        if (inv.status) setStatus(inv.status);
        setVendorInvoiceNumber(inv.vendor_invoice_number || '');
        setInvoiceDate(inv.invoice_date ? inv.invoice_date.slice(0, 10) : (inv.document_date ? inv.document_date.slice(0, 10) : new Date().toISOString().slice(0, 10)));
        setEntryDate(inv.document_date ? inv.document_date.slice(0, 10) : new Date().toISOString().slice(0, 10));
        setDueDate(inv.due_date ? inv.due_date.slice(0, 10) : '');
        setPurchaseOrderId(inv.purchase_order_id || '');
        setPurchaseOrderNumber(inv.purchase_order_number || '');
        setNotes(inv.notes || '');
        setDocumentDiscountAmount(Number(inv.discount_amount) || 0);
        setShippingCharges(Number(inv.shipping_amount) || 0);
        setOtherCharges(Number((inv as any).other_charges) || 0);
        const invMeta = (inv as any).metadata;
        if (invMeta && typeof invMeta.post_stock_entry === 'boolean') {
          setAutoConfirm(invMeta.post_stock_entry);
        } else {
          setAutoConfirm(inv.commercial_status === 'CONFIRMED');
        }
        if (inv.rounding_amount !== undefined && inv.rounding_amount !== null) {
          setIsRoundOffEnabled(Math.abs(Number(inv.rounding_amount)) > 0.0001);
        }
        setSelectedSupplier({
          value: String(inv.supplier_id),
          label: inv.supplier_name || `Supplier #${inv.supplier_id}`,
        });

        if (inv.lines && inv.lines.length > 0) {
          const mappedLines: VoucherLineItem[] = inv.lines.map((l: any, index: number) => {
            const qty = Number(l.quantity) || 1;
            const unitPrice = Number(l.unit_price) || 0;
            const discAmt = Number(l.discount_amount) || 0;
            const isPctDisc = l.discount_type === 'PERCENTAGE' && Number(l.discount_value) > 0;
            const discPct = isPctDisc ? Number(l.discount_value) : 0;
            const discType: 'PERCENTAGE' | 'FIXED' =
              isPctDisc ? 'PERCENTAGE' : discAmt > 0 ? 'FIXED' : 'PERCENTAGE';
            const discVal = isPctDisc ? discPct : discAmt;
            const taxableBase =
              Number(l.taxable_amount) > 0
                ? Number(l.taxable_amount)
                : Math.max(0, qty * unitPrice - discAmt);
            const taxAmt = Number(l.tax_amount) || 0;
            const taxRate =
              Number(l.tax_rate) > 0
                ? Number(l.tax_rate)
                : taxableBase > 0 && taxAmt > 0
                  ? Number(((taxAmt / taxableBase) * 100).toFixed(2))
                  : 0;
            const serials = Array.isArray(l.serial_numbers) ? l.serial_numbers : undefined;
            const batchCode = l.batch_number || l.batch_code || undefined;
            const expiryDate = l.expiry_date ? String(l.expiry_date).slice(0, 10) : undefined;
            return {
              id: l.id ? String(l.id) : `line-${index}-${l.product_id}`,
              product_id: String(l.product_id),
              variant_id: l.variant_id ? String(l.variant_id) : String(l.product_id),
              sku_code: l.sku || l.item_code || '',
              product_name: l.item_name || l.product_name_snapshot || 'Item',
              hsn_code: l.hsn_code || l.hsn_code_snapshot || '',
              packaging_name: l.uom || 'Unit',
              packaging_size: Number(l.packaging_size) > 0 ? Number(l.packaging_size) : 1,
              quantity: qty,
              free_qty: Number(l.free_qty) || 0,
              unit_price: unitPrice,
              discount_type: discType,
              discount_value: discVal,
              discount_percent: discPct,
              discount_amount: discAmt,
              tax_percent: taxRate,
              tax_amount: taxAmt,
              tax_inclusive: Boolean(l.tax_inclusive),
              line_total: Number(l.line_total) || Number((taxableBase + taxAmt).toFixed(2)),
              batch_code: batchCode,
              expiry_date: expiryDate,
              serial_numbers: serials,
              is_batch_tracking_enabled: Boolean(batchCode || expiryDate),
              is_serial_tracking_enabled: Boolean(serials && serials.length > 0),
              mrp: Number(l.mrp) || 0,
              sales_price: Number(l.sales_price) || 0,
              sale_discount: Number(l.sale_discount) || 0,
              barcode: l.barcode || '',
              remarks: l.remarks || l.notes || '',
            };
          });
          setItems(mappedLines);
        }
      });
    }
  }, [isEditMode, id, getInvoiceById]);

  // Dynamic Live Summary Calculation
  const computedSummary = useMemo(() => {
    return computeVoucherSummary({
      items,
      party: selectedSupplier,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
      isRoundOffEnabled,
    });
  }, [items, selectedSupplier, documentDiscountAmount, documentDiscountPercent, shippingCharges, otherCharges, isRoundOffEnabled]);

  const handleAddItem = useCallback((item: VoucherLineItem) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const handleAddItems = useCallback((newItems: VoucherLineItem[]) => {
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const handleUpdateItem = useCallback((index: number, updatedItem: VoucherLineItem) => {
    setItems((prev) => prev.map((item, i) => (i === index ? updatedItem : item)));
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleClearForm = useCallback(() => {
    setSelectedSupplier(null);
    setItems([]);
    setDocumentDiscountAmount(0);
    setDocumentDiscountPercent(0);
    setShippingCharges(0);
    setOtherCharges(0);
    setNotes('');
    setVendorInvoiceNumber('');
    setExpectedInvoiceAmount('');
    setEntryDate(new Date().toISOString().slice(0, 10));
    setDueDate('');
    setPurchaseOrderId('');
    setPurchaseOrderNumber('');
  }, []);

  const isValidDateStr = (val: string) => /^\d{4}-\d{2}-\d{2}$/.test(val) && !Number.isNaN(Date.parse(val));

  const executeSave = useCallback(async () => {
    if (!selectedSupplier?.value) {
      showToast('Please select a supplier [F2]', 'error');
      return;
    }
    if (!vendorInvoiceNumber.trim()) {
      showToast('Please enter the Vendor Bill / Invoice Number in More Details [F3]', 'error');
      return;
    }
    if (!isValidDateStr(entryDate)) {
      showToast('Please enter a valid Entry Date', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one line item [F4]', 'error');
      return;
    }

    const mappedImmediatePayment: ImmediatePaymentInput | undefined =
      !isEditMode &&
        autoConfirm &&
        immediatePayment &&
        immediatePayment.payment_mode !== 'CREDIT' &&
        immediatePayment.paid_amount > 0
        ? {
          payment_mode: immediatePayment.payment_mode,
          paid_amount: immediatePayment.paid_amount,
          branch_bank_account_id: immediatePayment.branch_bank_account_id,
          party_bank_account_id: immediatePayment.party_bank_account_id,
          reference: immediatePayment.reference,
          notes: immediatePayment.notes,
          split_lines: immediatePayment.split_lines?.map((sl) => ({
            payment_mode: sl.mode,
            amount: sl.amount,
            branch_bank_account_id: sl.branch_bank_account_id,
            party_bank_account_id: sl.party_bank_account_id,
            reference: sl.reference,
          })),
        }
        : undefined;

    const payload = buildCreatePurchaseInvoicePayload({
      supplierId: selectedSupplier.value,
      supplierName: selectedSupplier.label,
      vendorInvoiceNumber,
      seriesId: !isEditMode ? documentSeries.selectedSeriesId : undefined,
      seriesCode: !isEditMode ? documentSeries.selectedSeries?.series_code : undefined,
      invoiceDate,
      entryDate,
      dueDate,
      purchaseOrderId,
      purchaseOrderNumber,
      notes,
      discountAmount: computedSummary.documentDiscountTotal,
      taxAmount: computedSummary.tax_total,
      shippingAmount: shippingCharges,
      otherCharges,
      roundingAmount: computedSummary.round_off,
      immediatePayment: mappedImmediatePayment,
      autoConfirm,
      metadata: {
        post_stock_entry: autoConfirm,
        post_ledger_entry: autoConfirm,
      },
      items,
    });

    try {
      if (isEditMode && id) {
        await updateInvoice(id, payload);
        navigate(`/purchase-invoices?highlightedId=${id}`);
      } else {
        const created = await createInvoice(payload);
        navigate(`/purchase-invoices?highlightedId=${created?.id || ''}`);
      }
    } catch {
      // Error handled inside hook
    }
  }, [
    selectedSupplier,
    vendorInvoiceNumber,
    items,
    invoiceDate,
    entryDate,
    dueDate,
    purchaseOrderId,
    purchaseOrderNumber,
    notes,
    computedSummary,
    shippingCharges,
    otherCharges,
    immediatePayment,
    autoConfirm,
    isEditMode,
    id,
    updateInvoice,
    createInvoice,
    navigate,
    showToast,
  ]);

  const handleSave = useCallback(async () => {
    if (!selectedSupplier?.value) {
      showToast('Please select a supplier [F2]', 'error');
      return;
    }
    if (!vendorInvoiceNumber.trim()) {
      showToast('Please enter the Vendor Bill / Invoice Number in More Details [F3]', 'error');
      return;
    }
    if (!isValidDateStr(entryDate)) {
      showToast('Please enter a valid Entry Date', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one line item [F4]', 'error');
      return;
    }

    if (expectedInvoiceAmount.trim() !== '') {
      const enteredAmount = Number(expectedInvoiceAmount);
      if (!Number.isNaN(enteredAmount) && Math.abs(enteredAmount - computedSummary.grand_total) > 0.01) {
        setInvMismatchConfirm({
          enteredAmount,
          calculatedTotal: computedSummary.grand_total,
        });
        return;
      }
    }

    await executeSave();
  }, [selectedSupplier, vendorInvoiceNumber, entryDate, items.length, expectedInvoiceAmount, computedSummary.grand_total, executeSave, showToast]);

  const confirmInvMismatchSubmit = useCallback(async () => {
    setInvMismatchConfirm(null);
    await executeSave();
  }, [executeSave]);

  const cancelInvMismatchSubmit = useCallback(() => {
    setInvMismatchConfirm(null);
  }, []);

  const handleSearchSuppliers = useCallback(async (query: string): Promise<VoucherPartyOption[]> => {
    const orgs = await organisationService.searchOrganisations(
      query,
      { organisationType: 'supplier', status: 'ACTIVE' },
      50
    );
    return orgs.map((o: Organisation) => ({
      value: String(o.id),
      label: o.name || o.display_name || `Supplier #${o.id}`,
      gstin: o.gstin || o.tax_number,
      phone: o.phone || o.primary_contact_phone,
      state: o.state || o.billing_address?.state,
      state_code: o.state_code,
      meta: o,
    }));
  }, []);

  const { resolveTaxRate } = useHsnTaxResolver();
  const { checkDuplicateBarcode, fetchVariantPricing } = useVariantBatchPricing();

  const partyConfig: VoucherPartyConfig = useMemo(() => ({
    label: 'Supplier (F2)',
    placeholder: 'Search supplier by name, GSTIN [F2]...',
    onSearch: handleSearchSuppliers,
  }), [handleSearchSuppliers]);

  const catalogConfig: VoucherCatalogConfig = useMemo(() => ({
    searchEndpoint: '/catalogue/variants',
    searchParams: { is_active: true, limit: 40 },
    placeholder: 'Scan barcode or search purchasable items [F4]...',
    resolveTaxRate,
    onCheckDuplicateBarcode: checkDuplicateBarcode,
    onFetchVariantPricing: fetchVariantPricing,
    showStock: true,
    productsFirst: typeof window !== 'undefined' && localStorage.getItem('purchase_voucher_search_products_first') === 'true',
    renderCreateVariant: (props) =>
      React.createElement(QuickVariantCreateModal, {
        key: props.product?.id || props.product?.product_id || 'quick-variant',
        isOpen: props.isOpen,
        product: props.product,
        onClose: props.onClose,
        onSuccess: props.onVariantCreated,
      }),
  }), [resolveTaxRate]);

  const moreDetailsCount =
    (vendorInvoiceNumber ? 1 : 0) +
    (dueDate ? 1 : 0) +
    (notes ? 1 : 0) +
    (immediatePayment && immediatePayment.payment_mode !== 'CREDIT' && immediatePayment.paid_amount > 0 ? 1 : 0);

  const hasUnsavedChanges = useMemo(
    () =>
      !isEditMode &&
      (items.length > 0 ||
        Boolean(selectedSupplier) ||
        Boolean(vendorInvoiceNumber.trim()) ||
        Boolean(notes.trim()) ||
        documentDiscountAmount > 0 ||
        documentDiscountPercent > 0 ||
        shippingCharges > 0 ||
        otherCharges > 0),
    [
      isEditMode,
      items.length,
      selectedSupplier,
      vendorInvoiceNumber,
      notes,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
    ]
  );

  const handleCancel = useCallback(() => {
    navigate('/purchase-invoices');
  }, [navigate]);

  return {
    isEditMode,
    id,
    status,
    navigate,
    loading,
    hasUnsavedChanges,
    handleCancel,
    selectedSupplier,
    setSelectedSupplier,
    items,
    invoiceDate,
    setInvoiceDate,
    entryDate,
    setEntryDate,
    dueDate,
    setDueDate,
    vendorInvoiceNumber,
    setVendorInvoiceNumber,
    expectedInvoiceAmount,
    setExpectedInvoiceAmount,
    purchaseOrderId,
    setPurchaseOrderId,
    purchaseOrderNumber,
    setPurchaseOrderNumber,
    notes,
    setNotes,
    autoConfirm,
    setAutoConfirm,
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
    handleAddItem,
    handleAddItems,
    handleUpdateItem,
    handleRemoveItem,
    handleClearForm,
    handleSave,
    invMismatchConfirm,
    confirmInvMismatchSubmit,
    cancelInvMismatchSubmit,
    partyConfig,
    catalogConfig,
    moreDetailsCount,
    branchBankAccounts,
    supplierBankAccounts,
    branchBanksLoading,
    supplierBanksLoading,
    immediatePayment,
    setImmediatePayment,
    documentSeries,
  };
}
