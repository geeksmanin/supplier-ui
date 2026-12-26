import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  VoucherLineItem,
  VoucherPartyOption,
  VoucherPartyConfig,
  VoucherCatalogConfig,
  FastPaymentBankAccount,
  FastPaymentValue,
  computeVoucherSummary,
  useBranch,
  useToast,
  useDocumentSeries,
  apiClient,
} from '@geeksman/core-ui';
import { organisationService, Organisation, useOrganisationBankAccounts } from '@geeksman/contacts';
import { useHsnTaxResolver, fetchCatalogueVariantById } from '@geeksman/catalogue';
import { useVariantBatchPricing } from '@geeksman/pricing';
import { useSalesInvoicesApi, ImmediateSalesPaymentInput } from './useSalesInvoices';
import { useSalesOrders } from './useSalesOrders';
import { fetchSalesSettings } from './useSalesSettings';

export interface UseSalesOrderFastFormOptions {
  mode?: 'order' | 'invoice';
  onSwitchToClassic?: () => void;
}

export function useSalesOrderFastForm({ mode = 'order', onSwitchToClassic }: UseSalesOrderFastFormOptions) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { createSalesInvoice } = useSalesInvoicesApi();
  const { createSalesOrder } = useSalesOrders();

  const isInvoice = mode === 'invoice';
  const voucherType = isInvoice ? 'SALES_INVOICE' : 'SALES_ORDER';
  const docTitle = isInvoice ? 'Sales Invoice' : 'Sales Order';

  const [selectedCustomer, setSelectedCustomer] = useState<VoucherPartyOption | null>(null);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [voucherDate, setVoucherDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().slice(0, 10);
  });
  const [docNumber, setDocNumber] = useState<string>('');
  const [paymentTerms, setPaymentTerms] = useState<string>('Net 15 Days');
  const [billingAddress, setBillingAddress] = useState<string>('');
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [salesPersonId, setSalesPersonId] = useState<string>('');
  const [salesPersonOptions, setSalesPersonOptions] = useState<{ value: string; label: string }[]>([]);
  const [autoConfirm, setAutoConfirm] = useState<boolean>(true);
  const [defaultWarehouseId, setDefaultWarehouseId] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const [documentDiscountAmount, setDocumentDiscountAmount] = useState<number>(0);
  const [documentDiscountPercent, setDocumentDiscountPercent] = useState<number>(0);
  const [shippingCharges, setShippingCharges] = useState<number>(0);
  const [otherCharges, setOtherCharges] = useState<number>(0);
  const [isRoundOffEnabled, setIsRoundOffEnabled] = useState<boolean>(true);
  const [immediatePayment, setImmediatePayment] = useState<ImmediateSalesPaymentInput | null>(null);

  const { activeBranchDetails } = useBranch();
  const documentSeries = useDocumentSeries({
    documentType: isInvoice ? 'SALES_INVOICE' : 'SALES_ORDER',
    businessCode: activeBranchDetails?.code || undefined,
  });
  const { bankAccounts: branchBankAccountsRaw, loading: branchBanksLoading } = useOrganisationBankAccounts(
    activeBranchDetails?.organisation_id
  );
  const { bankAccounts: customerBankAccountsRaw, loading: customerBanksLoading } = useOrganisationBankAccounts(
    selectedCustomer?.value ? String(selectedCustomer.value) : undefined
  );

  useEffect(() => {
    let active = true;
    apiClient
      .get('/hr/staff')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setSalesPersonOptions(
          list.map((s: any) => ({
            value: String(s.id || s.staff_id || s.user_id || ''),
            label: s.name || s.full_name || s.email || `Staff #${s.id}`,
          })).filter((o: { value: string }) => Boolean(o.value))
        );
      })
      .catch(() => {
        if (active) setSalesPersonOptions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const branchBankAccounts: FastPaymentBankAccount[] = branchBankAccountsRaw;
  const customerBankAccounts: FastPaymentBankAccount[] = customerBankAccountsRaw;

  const onFastPaymentChange = useCallback((val: FastPaymentValue) => {
    if (val.payment_mode === 'CREDIT' || val.paid_amount <= 0) {
      setImmediatePayment(null);
      return;
    }
    setImmediatePayment({
      payment_mode: val.payment_mode,
      paid_amount: val.paid_amount,
      branch_bank_account_id: val.branch_bank_account_id,
      party_bank_account_id: val.party_bank_account_id,
      reference: val.reference,
      notes: val.notes,
      split_lines: val.split_lines,
    });
  }, []);

  useEffect(() => {
    if (!isInvoice) return;
    fetchSalesSettings('1')
      .then((res) => {
        const d = res?.data?.data;
        if (!d) return;
        if (d.default_source_location_id) {
          setDefaultWarehouseId(String(d.default_source_location_id));
        }
        if (d.auto_post_stock_ledger === false) {
          setAutoConfirm(false);
        }
      })
      .catch(() => { });
  }, [isInvoice]);

  const computedSummary = useMemo(() => {
    return computeVoucherSummary({
      items,
      party: selectedCustomer,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
      isRoundOffEnabled,
    });
  }, [items, selectedCustomer, documentDiscountAmount, documentDiscountPercent, shippingCharges, otherCharges, isRoundOffEnabled]);

  useEffect(() => {
    if (selectedCustomer?.meta) {
      const m = selectedCustomer.meta;
      const addr = m.primary_address || m.address || '';
      if (addr && !billingAddress) setBillingAddress(addr);
      if (addr && !shippingAddress) setShippingAddress(addr);
    }
  }, [selectedCustomer]);

  const handleAddItem = useCallback((newItem: VoucherLineItem) => {
    setItems((prev) => [...prev, newItem]);
  }, []);

  const handleAddItems = useCallback((newItems: VoucherLineItem[]) => {
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const handleUpdateItem = useCallback((index: number, updatedItem: VoucherLineItem) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = updatedItem;
      return next;
    });
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleClearForm = useCallback(() => {
    setSelectedCustomer(null);
    setItems([]);
    setDocumentDiscountAmount(0);
    setDocumentDiscountPercent(0);
    setShippingCharges(0);
    setOtherCharges(0);
    setNotes('');
    setSalesPersonId('');
    setBillingAddress('');
    setShippingAddress('');
  }, []);

  const handleSave = async () => {
    if (!selectedCustomer) {
      showToast('Please select a customer (Press F2)', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one line item (Press Ctrl+K)', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const customerMeta = selectedCustomer.meta || {};
      const customerSnapshot = {
        id: selectedCustomer.value,
        name: selectedCustomer.label,
        gstin: selectedCustomer.gstin || customerMeta.gstin || '',
        pan: customerMeta.pan || '',
        reg_type: customerMeta.registration_type || 'Regular',
        place_of_supply: selectedCustomer.state || selectedCustomer.state_code || '',
      };

      let savedId: any = null;
      if (isInvoice) {
        const invoicePayload = {
          invoice: {
            company_id: '1',
            invoice_number: docNumber.trim() || '',
            series_id: documentSeries.selectedSeriesId || undefined,
            series_code: documentSeries.selectedSeriesCode || undefined,
            customer_id: selectedCustomer.value,
            customer_gstin: selectedCustomer.gstin || null,
            customer_pan: customerMeta.pan || null,
            customer_reg_type: customerMeta.registration_type || 'Regular',
            place_of_supply: selectedCustomer.state || selectedCustomer.state_code || null,
            billing_address: billingAddress || null,
            shipping_address: shippingAddress || null,
            customer_snapshot_json: customerSnapshot,
            invoice_date: new Date(voucherDate).toISOString(),
            due_date: new Date(dueDate).toISOString(),
            payment_term: paymentTerms || undefined,
            warehouse_id: defaultWarehouseId || undefined,
            auto_confirm: autoConfirm,
            metadata: {
              post_stock_entry: autoConfirm,
              post_ledger_entry: autoConfirm,
            },
            status: 'UNPAID',
            subtotal: computedSummary.subtotal,
            discount_amount: computedSummary.discount_total,
            tax_amount: computedSummary.tax_total,
            cgst_total: computedSummary.tax_breakup.cgst,
            sgst_total: computedSummary.tax_breakup.sgst,
            igst_total: computedSummary.tax_breakup.igst,
            shipping_amount: shippingCharges,
            other_charges: otherCharges,
            rounding_amount: computedSummary.round_off,
            total_amount: computedSummary.grand_total,
            notes: notes || undefined,
            sales_person_id: salesPersonId || undefined,
            immediate_payment:
              autoConfirm && immediatePayment && immediatePayment.payment_mode !== 'CREDIT' && immediatePayment.paid_amount > 0
                ? immediatePayment
                : undefined,
          },
          lines: items.map((line, idx) => {
            const qty = Number(line.quantity) || 1;
            const unitPrice = Number(line.unit_price) || 0;
            const lineBase = qty * unitPrice;
            const lineDisc = Math.min(
              lineBase,
              Number(line.discount_amount) > 0
                ? Number(line.discount_amount)
                : Number(line.discount_percent) > 0
                  ? +((lineBase * Number(line.discount_percent)) / 100).toFixed(2)
                  : 0
            );
            const docFactor =
              computedSummary.subtotal > 0 && computedSummary.documentDiscountTotal > 0
                ? Math.max(0, (computedSummary.subtotal - computedSummary.documentDiscountTotal) / computedSummary.subtotal)
                : 1;
            const lineTaxRate = Number(line.tax_percent) || 0;
            const postDocTaxable = Math.max(0, lineBase - lineDisc) * docFactor;
            const lineTaxAmt =
              lineTaxRate > 0
                ? +((postDocTaxable * lineTaxRate) / 100).toFixed(2)
                : +((Number(line.tax_amount) || 0) * docFactor).toFixed(2);
            const isInterState = computedSummary.isInterState;
            return {
              line_no: idx + 1,
              product_id: String(line.product_id || line.variant_id || '1'),
              variant_id: String(line.variant_id || ''),
              product_name_snapshot: line.product_name || 'Product',
              sku: line.sku_code || undefined,
              hsn_code_snapshot: line.hsn_code || undefined,
              uom: line.packaging_name || 'Unit',
              quantity: qty,
              unit_price: unitPrice,
              discount_amount: Number(lineDisc.toFixed(2)),
              tax_amount: lineTaxAmt,
              cgst_rate: isInterState ? 0 : +(lineTaxRate / 2).toFixed(2),
              cgst_amount: isInterState ? 0 : +(lineTaxAmt / 2).toFixed(4),
              sgst_rate: isInterState ? 0 : +(lineTaxRate / 2).toFixed(2),
              sgst_amount: isInterState ? 0 : +(lineTaxAmt / 2).toFixed(4),
              igst_rate: isInterState ? lineTaxRate : 0,
              igst_amount: isInterState ? lineTaxAmt : 0,
              line_total: Number(Math.max(0, lineBase - lineDisc + lineTaxAmt).toFixed(2)),
              batch_number: line.batch_code || undefined,
              batch_code: line.batch_code || undefined,
              location_id: line.location_id || defaultWarehouseId || undefined,
              serial_numbers: Array.isArray(line.serial_numbers) && line.serial_numbers.length > 0 ? line.serial_numbers : undefined,
            };
          }),
        };

        const created = await createSalesInvoice(invoicePayload);
        savedId = created?.id || created?.invoice?.id;
        showToast('Sales Invoice created successfully!', 'success');
        navigate(`/sales-invoices?highlightedId=${savedId || ''}`);
      } else {
        const orderPayload = {
          order: {
            order_number: docNumber.trim() || '',
            series_id: documentSeries.selectedSeriesId || undefined,
            series_code: documentSeries.selectedSeriesCode || undefined,
            company_id: '1',
            branch_id: '1',
            customer_id: String(selectedCustomer.value),
            customer_name_snapshot: selectedCustomer.label,
            customer_snapshot_json: customerSnapshot,
            status: 'NEW',
            fulfillment_status: 'UNFULFILLED',
            payment_status: 'UNPAID',
            currency_code: 'INR',
            exchange_rate: 1.0,
            subtotal: computedSummary.subtotal,
            discount_amount: computedSummary.discount_total,
            tax_amount: computedSummary.tax_total,
            shipping_amount: computedSummary.shipping_charges,
            other_charges: computedSummary.other_charges ?? otherCharges,
            rounding_amount: computedSummary.round_off,
            total_amount: computedSummary.grand_total,
            notes: notes || undefined,
            sales_person_id: salesPersonId || undefined,
            billing_address_snapshot_json: billingAddress ? { address: billingAddress } : undefined,
            shipping_address_snapshot_json: shippingAddress ? { address: shippingAddress } : undefined,
          },
          lines: items.map((line, idx) => {
            const qty = Number(line.quantity) || 1;
            const unitPrice = Number(line.unit_price) || 0;
            const lineBase = qty * unitPrice;
            const lineDisc = Math.min(
              lineBase,
              Number(line.discount_amount) > 0
                ? Number(line.discount_amount)
                : Number(line.discount_percent) > 0
                  ? +((lineBase * Number(line.discount_percent)) / 100).toFixed(2)
                  : 0
            );
            const docFactor =
              computedSummary.subtotal > 0 && computedSummary.documentDiscountTotal > 0
                ? Math.max(0, (computedSummary.subtotal - computedSummary.documentDiscountTotal) / computedSummary.subtotal)
                : 1;
            const lineTaxRate = Number(line.tax_percent) || 0;
            const postDocTaxable = Math.max(0, lineBase - lineDisc) * docFactor;
            const lineTaxAmt =
              lineTaxRate > 0
                ? +((postDocTaxable * lineTaxRate) / 100).toFixed(2)
                : +((Number(line.tax_amount) || 0) * docFactor).toFixed(2);
            const isInterState = computedSummary.isInterState;
            return {
              line_no: idx + 1,
              company_id: '1',
              product_id: String(line.product_id || line.variant_id || '1'),
              variant_id: String(line.variant_id || ''),
              product_name_snapshot: line.product_name,
              sku: line.sku_code || '',
              hsn_code_snapshot: line.hsn_code || undefined,
              quantity: qty,
              unit_price: unitPrice,
              discount_amount: Number(lineDisc.toFixed(2)),
              tax_amount: lineTaxAmt,
              cgst_rate: isInterState ? 0 : +(lineTaxRate / 2).toFixed(2),
              sgst_rate: isInterState ? 0 : +(lineTaxRate / 2).toFixed(2),
              igst_rate: isInterState ? lineTaxRate : 0,
              line_total: Number(Math.max(0, lineBase - lineDisc + lineTaxAmt).toFixed(2)),
              product_snapshot_json: line.metadata || undefined,
            };
          }),
        };

        const res = await createSalesOrder(orderPayload);
        savedId = res?.data?.id || res?.data?.order?.id;
        showToast('Sales Order created successfully!', 'success');
        navigate(`/sales-orders?highlightedId=${savedId || ''}`);
      }
    } catch (err: any) {
      console.error('Failed to create sales voucher:', err);
      showToast(err.response?.data?.message || err.message || `Failed to create ${docTitle}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSearchCustomers = useCallback(async (query: string): Promise<VoucherPartyOption[]> => {
    const orgs = await organisationService.searchOrganisations(
      query,
      { organisationType: 'customer', status: 'ACTIVE' },
      50
    );
    return orgs.map((o: Organisation) => ({
      value: String(o.id),
      label: o.name || o.display_name || `Customer #${o.id}`,
      gstin: o.gstin || o.tax_number,
      phone: o.phone || o.primary_contact_phone,
      state: o.state || o.billing_address?.state,
      state_code: o.state_code,
      meta: o,
    }));
  }, []);

  const { resolveTaxRate } = useHsnTaxResolver();
  const { fetchVariantPricing } = useVariantBatchPricing();

  const partyConfig: VoucherPartyConfig = useMemo(() => ({
    label: 'Customer (F2)',
    placeholder: 'Search customer by name, GSTIN [F2]...',
    onSearch: handleSearchCustomers,
  }), [handleSearchCustomers]);

  const catalogConfig: VoucherCatalogConfig = useMemo(() => ({
    searchEndpoint: '/catalogue/variants',
    searchParams: { is_active: true, limit: 40 },
    placeholder: 'Scan barcode or search saleable items [Ctrl+K / F4]...',
    resolveTaxRate,
    onFetchVariantPricing: fetchVariantPricing,
    resolveProductById: fetchCatalogueVariantById,
    showStock: true,
    productsFirst: typeof window !== 'undefined' && localStorage.getItem('sales_voucher_search_products_first') === 'true',
  }), [resolveTaxRate, fetchVariantPricing]);

  const moreDetailsCount = (docNumber ? 1 : 0) + (dueDate ? 1 : 0) + (notes ? 1 : 0);
  const isDirty = useMemo(
    () =>
      items.length > 0 ||
      Boolean(selectedCustomer) ||
      Boolean(docNumber.trim()) ||
      Boolean(notes.trim()) ||
      documentDiscountAmount > 0 ||
      documentDiscountPercent > 0 ||
      shippingCharges > 0 ||
      otherCharges > 0,
    [
      items.length,
      selectedCustomer,
      docNumber,
      notes,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
    ]
  );

  const handleCancel = useCallback(() => {
    navigate(isInvoice ? '/sales-invoices' : '/sales-orders');
  }, [navigate, isInvoice]);

  return {
    isInvoice,
    voucherType,
    docTitle,
    onSwitchToClassic,
    selectedCustomer,
    setSelectedCustomer,
    items,
    setItems,
    voucherDate,
    setVoucherDate,
    dueDate,
    setDueDate,
    docNumber,
    setDocNumber,
    paymentTerms,
    setPaymentTerms,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    notes,
    setNotes,
    salesPersonId,
    setSalesPersonId,
    salesPersonOptions,
    autoConfirm,
    setAutoConfirm,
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
    immediatePayment,
    setImmediatePayment,
    onFastPaymentChange,
    branchBankAccounts,
    branchBanksLoading,
    customerBankAccounts,
    customerBanksLoading,
    summary: computedSummary,
    partyConfig,
    catalogConfig,
    moreDetailsCount,
    handleAddItem,
    handleAddItems,
    handleUpdateItem,
    handleRemoveItem,
    handleClearForm,
    handleSave,
    documentSeries,
    isDirty,
    onCancel: handleCancel,
  };
}
