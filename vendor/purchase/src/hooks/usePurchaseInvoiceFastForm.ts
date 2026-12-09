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
        setSelectedSupplier({
          value: String(inv.supplier_id),
          label: inv.supplier_name || `Supplier #${inv.supplier_id}`,
        });

        if (inv.lines && inv.lines.length > 0) {
          const mappedLines: VoucherLineItem[] = inv.lines.map((l, index) => ({
            id: `line-${index}-${Date.now()}`,
            product_id: String(l.product_id),
            variant_id: l.variant_id ? String(l.variant_id) : String(l.product_id),
            sku_code: l.sku || l.item_code || '',
            product_name: l.item_name || 'Item',
            packaging_name: l.uom || 'Unit',
            packaging_size: 1,
            quantity: l.quantity,
            unit_price: l.unit_price,
            discount_type: Number(l.discount_amount) > 0 ? 'FIXED' : 'PERCENTAGE',
            discount_value: Number(l.discount_amount) || 0,
            discount_percent: 0,
            discount_amount: Number(l.discount_amount) || 0,
            tax_percent: Number((l as any).tax_rate ?? 0),
            tax_amount: Number(l.tax_amount) || 0,
            line_total: l.line_total || (l.quantity * l.unit_price),
            batch_code: l.batch_number,
            mrp: Number((l as any).mrp) || 0,
            sales_price: Number((l as any).sales_price) || 0,
            sale_discount: Number((l as any).sale_discount) || 0,
            barcode: (l as any).barcode || '',
          }));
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
    setDueDate('');
    setPurchaseOrderId('');
    setPurchaseOrderNumber('');
  }, []);

  const handleSave = useCallback(async () => {
    if (!selectedSupplier?.value) {
      showToast('Please select a supplier [F2]', 'error');
      return;
    }
    if (!vendorInvoiceNumber.trim()) {
      showToast('Please enter the Vendor Bill / Invoice Number in More Details [F3]', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one line item [F4]', 'error');
      return;
    }

    if (expectedInvoiceAmount.trim() !== '') {
      const enteredAmount = Number(expectedInvoiceAmount);
      if (!Number.isNaN(enteredAmount) && Math.abs(enteredAmount - computedSummary.grand_total) > 0.01) {
        showToast(
          `Value not matched: entered invoice amount (${enteredAmount.toFixed(2)}) differs from calculated total (${computedSummary.grand_total.toFixed(2)})`,
          'warning'
        );
      }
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
