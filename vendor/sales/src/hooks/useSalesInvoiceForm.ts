import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  FastPaymentBankAccount,
  FastPaymentValue,
  useBranch,
  useToast,
  useFormKeyboardShortcuts,
  useFormDraft,
  INDIAN_STATES_GST_OPTIONS,
  computeVoucherSummary,
  useDocumentSeries,
} from '@geeksman/core-ui';
import { useSalesOrderLookup } from './useSalesOrderLookup';
import { useOrganisations, useOrganisationBankAccounts } from '@geeksman/contacts';
import { fetchCatalogueVariants, fetchCatalogueCurrencies, lookupHSNReference } from '@geeksman/catalogue';
import { SalesInvoiceFormData, SalesInvoiceLineItem } from '../components/SalesInvoiceFormPage.types';
import { useVariantResolver } from './useVariantResolver';
import { useSalesInvoicesApi, ImmediateSalesPaymentInput } from './useSalesInvoices';
import { fetchSalesOrdersList } from './useSalesOrders';

const createEmptyLine = (): SalesInvoiceLineItem => ({
  product_id: '',
  variant_id: '',
  sku: '',
  hsn_code_snapshot: '',
  quantity: 1,
  free_qty: 0,
  unit_price: 0,
  tax_percent: 0,
  tax_amount: 0,
  line_total: 0,
});

const initialFormData: SalesInvoiceFormData = {
  invoice_number: '',
  auto_generate_invoice_number: true,
  company_id: '1',
  customer_id: '',
  customer_name_snapshot: '',
  customer_gstin: '',
  customer_pan: '',
  customer_reg_type: 'Regular',
  place_of_supply: '',
  billing_address: '',
  shipping_address: '',
  sales_order_id: '',
  invoice_date: new Date().toISOString().split('T')[0],
  due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'UNPAID',
  currency_code: 'INR',
  subtotal: 0,
  discount_amount: 0,
  tax_amount: 0,
  total_amount: 0,
  notes: '',
  payment_terms: 'Net 15 Days',
  auto_post_stock: true,
  lines: [createEmptyLine()],
};

export function useSalesInvoiceForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const isEdit = !!id;
  const isView = isEdit && !location.pathname.includes('/edit') && !window.location.hash.includes('/edit');

  const [formData, setFormData] = useState<SalesInvoiceFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { resolveVariants } = useVariantResolver();
  const { getSalesInvoiceById, createSalesInvoice, updateSalesInvoice } = useSalesInvoicesApi();
  const { searchOrganisations, getOrganisationById } = useOrganisations({
    baseFilter: { organisationType: 'customer', status: 'ACTIVE' },
    autoFetch: false,
  });
  const { fetchSalesOrder } = useSalesOrderLookup();

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [orgAddresses, setOrgAddresses] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingLineIndex, setEditingLineIndex] = useState<number | null>(null);
  const [immediatePayment, setImmediatePayment] = useState<ImmediateSalesPaymentInput | null>(null);

  const { activeBranchDetails } = useBranch();
  const documentSeries = useDocumentSeries({
    documentType: 'SALES_INVOICE',
    businessCode: activeBranchDetails?.code || undefined,
    enabled: !isEdit && !isView,
  });
  const { bankAccounts: branchBankAccountsRaw, loading: branchBanksLoading } = useOrganisationBankAccounts(
    activeBranchDetails?.organisation_id
  );
  const { bankAccounts: customerBankAccountsRaw, loading: customerBanksLoading } = useOrganisationBankAccounts(
    formData.customer_id || undefined
  );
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

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft<SalesInvoiceFormData>({
    formKey: 'sales-invoice-new',
    formData,
    isEdit,
    onRestore: (draftData) => {
      setFormData(draftData);
      showToast('Draft restored successfully', 'info');
    },
  });

  const onBack = useCallback(() => {
    navigate(`/sales-invoices${location.search || ''}`);
  }, [navigate, location.search]);

  const updateField = useCallback(<K extends keyof SalesInvoiceFormData>(field: K, value: SalesInvoiceFormData[K]) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'discount_amount') {
        const subtotal = next.subtotal || 0;
        const discount = Number(value) || 0;
        const tax = next.tax_amount || 0;
        next.total_amount = Math.max(0, subtotal - discount + tax);
      }
      return next;
    });
  }, []);

  const formatAddressString = (addr: any) => {
    if (!addr) return '';
    return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country]
      .filter(Boolean)
      .join(', ');
  };

  const loadOrgDetailsAndAddresses = async (orgId: string) => {
    if (!orgId) {
      setOrgAddresses([]);
      return;
    }
    try {
      const selectedOrg = organisations.find((o) => String(o.id) === String(orgId));
      const gst = (selectedOrg?.gstin || selectedOrg?.tax_number?.String || selectedOrg?.tax_number || selectedOrg?.statutory_info?.gst || selectedOrg?.statutory_info?.gstin || '').trim();
      const panVal = (selectedOrg?.pan || selectedOrg?.registration_number?.String || selectedOrg?.registration_number || selectedOrg?.statutory_info?.pan || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
      const reg = selectedOrg?.reg_type || selectedOrg?.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
      let pos = '';
      if (gst.length >= 2) {
        const stateCode = gst.substring(0, 2);
        const matched = INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(stateCode))?.label;
        if (matched) pos = matched;
      }

      if (!isEdit) {
        setFormData((prev) => ({
          ...prev,
          customer_gstin: gst || prev.customer_gstin || '',
          customer_pan: panVal || prev.customer_pan || '',
          customer_reg_type: reg || prev.customer_reg_type || 'Regular',
          place_of_supply: pos || prev.place_of_supply || '',
        }));
      }

      const fullOrg = (await getOrganisationById(orgId)) as any;
      if (fullOrg) {
        setOrganisations((prev) => {
          if (!prev.some((o) => String(o.id) === String(fullOrg.id))) {
            return [...prev, fullOrg];
          }
          return prev.map((o) => (String(o.id) === String(fullOrg.id) ? fullOrg : o));
        });
        const freshGst = (fullOrg.gstin || fullOrg.tax_number?.String || fullOrg.tax_number || fullOrg.statutory_info?.gst || fullOrg.statutory_info?.gstin || gst).trim();
        const freshPan = (fullOrg.pan || fullOrg.registration_number?.String || fullOrg.registration_number || fullOrg.statutory_info?.pan || (freshGst.length >= 12 ? freshGst.substring(2, 12) : '') || panVal).trim();
        const freshReg = fullOrg.reg_type || fullOrg.statutory_info?.registration_type || (freshGst ? 'Regular' : 'Unregistered');
        let freshPos = '';
        if (freshGst.length >= 2) {
          const stateCode = freshGst.substring(0, 2);
          const matched = INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(stateCode))?.label;
          if (matched) freshPos = matched;
        }

        setFormData((prev) => ({
          ...prev,
          customer_gstin: !isEdit || !prev.customer_gstin ? freshGst || prev.customer_gstin : prev.customer_gstin,
          customer_pan: !isEdit || !prev.customer_pan ? freshPan || prev.customer_pan : prev.customer_pan,
          customer_reg_type: !isEdit || !prev.customer_reg_type ? freshReg || prev.customer_reg_type : prev.customer_reg_type,
          place_of_supply: !isEdit || !prev.place_of_supply ? freshPos || prev.place_of_supply : prev.place_of_supply,
        }));

        const addrs = Array.isArray(fullOrg.addresses) ? fullOrg.addresses : [];
        setOrgAddresses(addrs);
        if (!isEdit && addrs.length > 0) {
          const billing = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
          const shipping = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
          setFormData((prev) => ({
            ...prev,
            billing_address: prev.billing_address || (billing ? formatAddressString(billing) : ''),
            shipping_address: prev.shipping_address || (shipping ? formatAddressString(shipping) : ''),
          }));
        }
      } else {
        setOrgAddresses([]);
      }
    } catch (err) {
      console.error('Failed to load org details:', err);
      setOrgAddresses([]);
    }
  };

  useEffect(() => {
    if (formData.customer_id) {
      loadOrgDetailsAndAddresses(formData.customer_id);
    } else {
      setOrgAddresses([]);
    }
  }, [formData.customer_id]);

  const computeFormSummary = (
    lines: SalesInvoiceLineItem[],
    discount: number,
    extraCharges?: { shipping_amount?: number; other_charges?: number; rounding_amount?: number }
  ) => {
    const voucherLines = lines.map((line, idx) => {
      const qty = Number(line.quantity) || 0;
      const unitPrice = Number(line.unit_price) || 0;
      const lineBase = qty * unitPrice;
      const lineDiscPct = Number(line.discount_percent) || 0;
      const lineDiscAmt =
        Number(line.discount_amount) > 0
          ? Math.min(lineBase, Number(line.discount_amount))
          : lineDiscPct > 0
            ? Number(((lineBase * lineDiscPct) / 100).toFixed(2))
            : 0;
      const lineNet = Math.max(0, lineBase - lineDiscAmt);
      const lineTaxAmt = Number(line.tax_amount) || 0;
      const derivedTaxPct =
        Number(line.tax_percent) > 0
          ? Number(line.tax_percent)
          : lineNet > 0 && lineTaxAmt > 0
            ? +((lineTaxAmt / lineNet) * 100).toFixed(4)
            : 0;
      return {
        id: line.id || String(idx),
        variant_id: line.variant_id || String(line.product_id || idx),
        sku_code: line.sku || '',
        product_name: line.product_name_snapshot || 'Item',
        quantity: qty,
        packaging_name: 'Unit',
        packaging_size: 1,
        unit_price: unitPrice,
        tax_percent: derivedTaxPct,
        tax_amount: lineTaxAmt,
        discount_percent: lineDiscPct,
        discount_amount: lineDiscAmt,
        line_total: Number(line.line_total) || 0,
      };
    });
    const summary = computeVoucherSummary({
      items: voucherLines,
      documentDiscountAmount: Number(discount) || 0,
      isRoundOffEnabled: false,
      taxInclusive: false,
    });
    const shipping = Number(extraCharges?.shipping_amount ?? formData.shipping_amount ?? 0);
    const other = Number(extraCharges?.other_charges ?? formData.other_charges ?? 0);
    const rounding = Number(extraCharges?.rounding_amount ?? formData.rounding_amount ?? 0);
    const totalAmount = Number(
      Math.max(0, summary.grand_total + shipping + other + rounding).toFixed(2)
    );
    return {
      subtotal: summary.subtotal,
      tax_amount: summary.tax_total,
      total_amount: totalAmount,
    };
  };

  const handleOpenAddModal = () => {
    setEditingLineIndex(null);
    setIsItemModalOpen(true);
  };

  const handleOpenEditModal = (index: number) => {
    setEditingLineIndex(index);
    setIsItemModalOpen(true);
  };

  const handleSaveModalItem = (item: SalesInvoiceLineItem) => {
    setFormData((prev) => {
      let newLines = [...prev.lines];
      if (editingLineIndex !== null && editingLineIndex >= 0 && editingLineIndex < newLines.length) {
        newLines[editingLineIndex] = item;
      } else if (newLines.length === 1 && !newLines[0].variant_id && !newLines[0].product_name_snapshot && newLines[0].unit_price === 0) {
        newLines = [item];
      } else {
        newLines.push(item);
      }
      return { ...prev, lines: newLines, ...computeFormSummary(newLines, prev.discount_amount) };
    });
  };

  const handleAddLine = () => {
    setFormData((prev) => {
      const newLines: SalesInvoiceLineItem[] = [...prev.lines, createEmptyLine()];
      return { ...prev, lines: newLines, ...computeFormSummary(newLines, prev.discount_amount) };
    });
  };

  const handleRemoveLine = (index: number) => {
    setFormData((prev) => {
      if (prev.lines.length <= 1) return prev;
      const newLines = prev.lines.filter((_, i) => i !== index);
      return { ...prev, lines: newLines, ...computeFormSummary(newLines, prev.discount_amount) };
    });
  };

  const handleLineChange = (index: number, field: keyof SalesInvoiceLineItem, value: any, extraMeta?: any) => {
    setFormData((prev) => {
      const newLines = [...prev.lines];
      const current = { ...newLines[index] };
      let hsnToFetchTax: string | null = null;

      if (field === 'variant_id') {
        current.variant_id = String(value);
        const selectedVariant = extraMeta || variants.find((v) => String(v.id) === String(value));
        if (selectedVariant) {
          current.product_id = String(selectedVariant.product_id || selectedVariant.productId || selectedVariant.product?.id || '1');
          current.product_name_snapshot = selectedVariant.product?.name || selectedVariant.productName || selectedVariant.product_name || selectedVariant.name || 'Product';
          current.sku = selectedVariant.sku || selectedVariant.sku_code || selectedVariant.skuCode || '';
          const hsn = selectedVariant.hsn_code || selectedVariant.hsn || selectedVariant.hsnCode || selectedVariant.product?.hsn_code || selectedVariant.product?.hsn;
          if (hsn) current.hsn_code_snapshot = String(hsn);
          const price = selectedVariant.sale_price ?? selectedVariant.salePrice ?? selectedVariant.price ?? selectedVariant.selling_price ?? selectedVariant.mrp ?? selectedVariant.subscription_rule?.base_renewal_price;
          if (price !== undefined && price !== null) current.unit_price = Number(price) || 0;
          const rawTaxRate = selectedVariant.tax_rate ?? selectedVariant.tax_percent ?? selectedVariant.taxRate ?? selectedVariant.gst_rate ?? selectedVariant.igst ?? selectedVariant.product?.tax_rate ?? selectedVariant.product?.gst_rate;
          const numTaxRate = Number(rawTaxRate);
          if (!isNaN(numTaxRate) && numTaxRate > 0) current.tax_percent = numTaxRate;
          else if (hsn) hsnToFetchTax = String(hsn);
        }
      } else if (field === 'hsn_code_snapshot') {
        current.hsn_code_snapshot = String(value || '');
        const metaIgst = extraMeta ? Number(extraMeta.igst) || Number(extraMeta.gst_rate) || Number(extraMeta.tax_percent) || Number(extraMeta.tax_rate) || 0 : 0;
        if (metaIgst > 0) current.tax_percent = metaIgst;
        else if (current.hsn_code_snapshot) hsnToFetchTax = current.hsn_code_snapshot;
      } else if (
        field === 'tax_percent' ||
        field === 'quantity' ||
        field === 'unit_price' ||
        field === 'mrp' ||
        field === 'discount_amount' ||
        field === 'discount_percent'
      ) {
        current[field] = Number(value) || 0;
        if (field === 'discount_percent') {
          const base = (Number(current.quantity) || 0) * (Number(current.unit_price) || 0);
          current.discount_amount = Number(((base * (Number(value) || 0)) / 100).toFixed(2));
          current.discount_type = Number(value) > 0 ? 'PERCENTAGE' : undefined;
          current.discount_value = Number(value) > 0 ? Number(value) : undefined;
        } else if (field === 'discount_amount') {
          current.discount_type = Number(value) > 0 ? 'FIXED' : undefined;
          current.discount_value = Number(value) > 0 ? Number(value) : undefined;
          current.discount_percent = 0;
        }
      } else if (field === 'tax_amount') {
        current.tax_amount = Number(value) || 0;
        const qty = Number(current.quantity) || 0;
        const price = Number(current.unit_price) || 0;
        const netBase = Math.max(0, qty * price - (Number(current.discount_amount) || 0));
        if (netBase > 0) {
          current.tax_percent = Number(((current.tax_amount / netBase) * 100).toFixed(2));
        }
      } else {
        (current as any)[field] = value;
      }

      const qty = Number(current.quantity) || 0;
      const price = Number(current.unit_price) || 0;
      const lineDisc = Math.min(qty * price, Math.max(0, Number(current.discount_amount) || 0));
      const netBase = Math.max(0, qty * price - lineDisc);
      if (field !== 'tax_amount' && current.tax_percent !== undefined && current.tax_percent !== null) {
        current.tax_amount = Number(((netBase * current.tax_percent) / 100).toFixed(2));
      }
      current.line_total = Number((netBase + (Number(current.tax_amount) || 0)).toFixed(2));
      newLines[index] = current;

      if (hsnToFetchTax) {
        lookupHSNReference(hsnToFetchTax).then((matched) => {
          const fetchedRate = Number(matched?.igst) || 0;
          if (fetchedRate > 0) {
            setFormData((prevForm) => {
              const updatedLines = [...prevForm.lines];
              if (updatedLines[index]) {
                const lineToUpdate = { ...updatedLines[index] };
                lineToUpdate.tax_percent = fetchedRate;
                const lq = Number(lineToUpdate.quantity) || 0;
                const lp = Number(lineToUpdate.unit_price) || 0;
                lineToUpdate.tax_amount = Number(((lq * lp * fetchedRate) / 100).toFixed(2));
                lineToUpdate.line_total = Number((lq * lp + lineToUpdate.tax_amount).toFixed(2));
                updatedLines[index] = lineToUpdate;
                return { ...prevForm, lines: updatedLines, ...computeFormSummary(updatedLines, prevForm.discount_amount) };
              }
              return prevForm;
            });
          }
        }).catch(() => { });
      }

      return { ...prev, lines: newLines, ...computeFormSummary(newLines, prev.discount_amount) };
    });
  };

  const handleSelectSalesOrder = async (orderId: string) => {
    updateField('sales_order_id', orderId);
    if (!orderId) return;
    try {
      setLoading(true);
      const data = await fetchSalesOrder(orderId);
      const order = data?.order || data;
      const rawLines = data?.lines || order?.lines || [];
      if (order) {
        setFormData((prev) => {
          const nextLines: SalesInvoiceLineItem[] = rawLines.length > 0 ? rawLines.map((li: any) => {
            const qty = Number(li.quantity) || 1;
            const price = Number(li.unit_price) || 0;
            const tax = Number(li.tax_amount) || 0;
            return {
              product_id: String(li.product_id || '1'),
              variant_id: String(li.variant_id || ''),
              product_name_snapshot: li.product_name_snapshot || li.product_name || 'Product',
              sku: li.sku || li.sku_snapshot,
              hsn_code_snapshot: li.hsn_code_snapshot,
              quantity: qty,
              unit_price: price,
              tax_amount: tax,
              line_total: qty * price + tax,
            };
          }) : prev.lines;
          return {
            ...prev,
            customer_id: order.customer_id ? String(order.customer_id) : prev.customer_id,
            currency_code: order.currency_code || prev.currency_code,
            lines: nextLines,
            billing_address: order.billing_address || prev.billing_address,
            shipping_address: order.shipping_address || prev.shipping_address,
            ...computeFormSummary(nextLines, prev.discount_amount),
          };
        });
        showToast(`Imported details from order ${order.order_number || `#${orderId}`}`, 'info');
      }
    } catch (err) {
      console.error('Failed to load linked sales order details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearForm = () => {
    setFormData(initialFormData);
    setImmediatePayment(null);
    handleClearDraft();
    showToast('Invoice form draft has been reset.', 'info');
  };

  const loadMetadata = async () => {
    try {
      const [orgs, varRes, orderRes, curRes] = await Promise.allSettled([
        searchOrganisations(''),
        fetchCatalogueVariants({ limit: 100 }),
        fetchSalesOrdersList({ limit: 100 }),
        fetchCatalogueCurrencies({ limit: 100 }),
      ]);
      if (orgs.status === 'fulfilled' && Array.isArray(orgs.value)) {
        setOrganisations((prev) => {
          const merged = [...orgs.value];
          prev.forEach((p) => {
            if (!merged.some((m) => String(m.id) === String(p.id))) {
              merged.push(p);
            }
          });
          return merged;
        });
      }
      if (varRes.status === 'fulfilled' && varRes.value?.data) setVariants(varRes.value.data);
      if (orderRes.status === 'fulfilled' && orderRes.value?.data) setSalesOrders(orderRes.value.data);
      if (curRes.status === 'fulfilled' && curRes.value?.data) setCurrencies(curRes.value.data);
    } catch (err) {
      console.error('Failed to load invoice form metadata:', err);
    }
  };

  const loadInvoiceData = async (invoiceId: string) => {
    setLoading(true);
    try {
      const data = await getSalesInvoiceById(invoiceId);
      const inv = data?.invoice || data;
      const rawLines = data?.lines || inv?.lines || [];
      if (inv) {
        let gstin = inv.customer_gstin || '';
        let pan = inv.customer_pan || '';
        let regType = inv.customer_reg_type || 'Regular';
        let pos = inv.place_of_supply || '';
        let bAddr = inv.billing_address || '';
        let sAddr = inv.shipping_address || '';
        let snapshotName = inv.customer_name_snapshot || inv.customer_name || '';

        if (inv.customer_snapshot_json) {
          try {
            const snap = typeof inv.customer_snapshot_json === 'string' ? JSON.parse(inv.customer_snapshot_json) : inv.customer_snapshot_json;
            if (snap) {
              if (!snapshotName && snap.name) snapshotName = snap.name;
              if (snap.gstin) gstin = snap.gstin;
              if (snap.pan) pan = snap.pan;
              if (snap.reg_type) regType = snap.reg_type;
              if (snap.place_of_supply) pos = snap.place_of_supply;
            }
          } catch { }
        }

        if (inv.customer_id && snapshotName) {
          setOrganisations((prev) => {
            if (prev.some((o) => String(o.id) === String(inv.customer_id))) return prev;
            return [{ id: String(inv.customer_id), name: snapshotName, gstin, pan, reg_type: regType }, ...prev];
          });
        }

        const loadedLines: SalesInvoiceLineItem[] = rawLines.length > 0 ? rawLines.map((l: any) => {
          const qty = Number(l.quantity) || 1;
          const price = Number(l.unit_price) || 0;
          const discAmt = Number(l.discount_amount) || 0;
          const discPct =
            Number(l.discount_percent) > 0
              ? Number(l.discount_percent)
              : l.discount_type === 'PERCENTAGE' && Number(l.discount_value) > 0
                ? Number(l.discount_value)
                : 0;
          const netBase = Math.max(0, qty * price - discAmt);
          const tax = Number(l.tax_amount) || 0;
          const sumComponentRates =
            (Number(l.cgst_rate) || 0) + (Number(l.sgst_rate) || 0) + (Number(l.igst_rate) || 0);
          const explicitTaxRate = Number(l.tax_rate ?? l.tax_percent ?? 0);
          const taxPercent =
            explicitTaxRate > 0
              ? explicitTaxRate
              : sumComponentRates > 0
                ? sumComponentRates
                : netBase > 0 && tax > 0
                  ? Number(((tax / netBase) * 100).toFixed(2))
                  : 0;
          const mrpVal = Number(l.mrp) || 0;
          return {
            id: l.id,
            product_id: String(l.product_id || '1'),
            variant_id: String(l.variant_id || ''),
            product_name_snapshot: l.product_name_snapshot && l.product_name_snapshot !== 'Product' ? l.product_name_snapshot : l.product_name || '',
            sku: l.sku,
            hsn_code_snapshot: l.hsn_code_snapshot,
            quantity: qty,
            free_qty: Number(l.free_qty) || 0,
            mrp: mrpVal,
            unit_price: price,
            discount_type: l.discount_type || (discPct > 0 ? 'PERCENTAGE' : discAmt > 0 ? 'FIXED' : undefined),
            discount_value: l.discount_value !== undefined && l.discount_value !== null ? Number(l.discount_value) : (discPct > 0 ? discPct : discAmt > 0 ? discAmt : undefined),
            discount_percent: discPct,
            discount_amount: discAmt,
            tax_percent: taxPercent,
            tax_amount: tax,
            line_total: Number(l.line_total) || Number((netBase + tax).toFixed(2)),
            batch_code: l.batch_code || l.batch_number || undefined,
            batch_number: l.batch_number || l.batch_code || undefined,
            location_id: l.location_id || undefined,
            serial_numbers: Array.isArray(l.serial_numbers) ? l.serial_numbers : undefined,
          };
        }) : [createEmptyLine()];

        setFormData({
          invoice_number: inv.invoice_number || '',
          auto_generate_invoice_number: false,
          company_id: String(inv.company_id || '1'),
          customer_id: String(inv.customer_id || ''),
          customer_name_snapshot: snapshotName,
          customer_snapshot_json: inv.customer_snapshot_json
            ? (typeof inv.customer_snapshot_json === 'string'
              ? inv.customer_snapshot_json
              : JSON.stringify(inv.customer_snapshot_json))
            : '',
          customer_gstin: gstin,
          customer_pan: pan,
          customer_reg_type: regType,
          place_of_supply: pos,
          billing_address: bAddr,
          shipping_address: sAddr,
          sales_order_id: inv.sales_order_id ? String(inv.sales_order_id) : '',
          invoice_date: inv.invoice_date ? inv.invoice_date.split('T')[0] : new Date().toISOString().split('T')[0],
          due_date: inv.due_date ? inv.due_date.split('T')[0] : '',
          status: inv.status || 'DRAFT',
          currency_code: inv.currency_code || 'INR',
          subtotal: Number(inv.subtotal) || 0,
          discount_amount: Number(inv.discount_amount) || 0,
          tax_amount: Number(inv.tax_amount) || 0,
          shipping_amount: Number(inv.shipping_amount) || 0,
          other_charges: Number(inv.other_charges) || 0,
          rounding_amount: Number(inv.rounding_amount) || 0,
          total_amount: Number(inv.total_amount) || 0,
          notes: inv.notes || '',
          payment_terms: inv.payment_terms || 'Net 15 Days',
          auto_post_stock: inv.metadata?.post_stock_entry ?? true,
          lines: loadedLines,
        });

        const linesToResolve = loadedLines.filter((l) => (!l.product_name_snapshot || l.product_name_snapshot === 'Product') && (l.variant_id || l.sku));
        if (linesToResolve.length > 0) {
          resolveVariants(linesToResolve).then(({ resolvedVariants, nameMap }) => {
            if (resolvedVariants.length > 0) {
              setVariants((prev) => {
                const next = [...prev];
                resolvedVariants.forEach((rv) => {
                  if (!next.some((x) => String(x.id) === String(rv.id))) next.push(rv);
                });
                return next;
              });
              setFormData((prev) => ({
                ...prev,
                lines: prev.lines.map((line) => {
                  if (!line.product_name_snapshot || line.product_name_snapshot === 'Product') {
                    const matchedName = (line.id && nameMap[String(line.id)]) ||
                      (line.variant_id && nameMap[String(line.variant_id)]) ||
                      (line.sku && nameMap[String(line.sku)]);
                    if (matchedName) return { ...line, product_name_snapshot: matchedName };
                  }
                  return line;
                }),
              }));
            }
          });
        }
      }
    } catch (err: any) {
      console.error('Failed to load invoice:', err);
      showToast(
        err.response?.data?.error?.message || (err.response?.data?.message && err.response.data.message !== 'Error' ? err.response.data.message : '') || 'Failed to load sales invoice',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetadata();
    if (id) loadInvoiceData(id);
  }, [id]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.customer_id && !formData.customer_name_snapshot) {
      showToast('Please select a customer organisation.', 'warning');
      return;
    }
    if (!formData.auto_generate_invoice_number && !formData.invoice_number.trim()) {
      showToast('Please enter an invoice number or enable auto-generation.', 'warning');
      return;
    }
    const validLines = formData.lines.filter((l) =>
      Boolean(l.variant_id && l.variant_id.trim() !== '') ||
      Boolean(l.product_name_snapshot && l.product_name_snapshot.trim() !== '') ||
      (Number(l.unit_price) > 0 && Number(l.quantity) > 0)
    );
    if (validLines.length === 0) {
      showToast('Please add at least one line item with a selected product/variant.', 'warning');
      return;
    }

    const linesTotals = computeFormSummary(validLines, formData.discount_amount);
    const selectedOrg = organisations.find((o) => String(o.id) === String(formData.customer_id));
    const resolvedCustomerName = selectedOrg?.name || selectedOrg?.legal_name || formData.customer_name_snapshot || '';
    const customerSnapshot = {
      id: formData.customer_id,
      name: resolvedCustomerName,
      gstin: formData.customer_gstin,
      pan: formData.customer_pan,
      reg_type: formData.customer_reg_type,
      place_of_supply: formData.place_of_supply,
    };

    const payload = {
      invoice: {
        company_id: formData.company_id || '1',
        invoice_number: formData.auto_generate_invoice_number ? '' : formData.invoice_number,
        series_id: formData.series_id ?? documentSeries.selectedSeriesId ?? undefined,
        series_code: formData.series_code || documentSeries.selectedSeriesCode || undefined,
        customer_id: formData.customer_id || '',
        customer_name_snapshot: resolvedCustomerName,
        customer_gstin: formData.customer_gstin || null,
        customer_pan: formData.customer_pan || null,
        customer_reg_type: formData.customer_reg_type || null,
        place_of_supply: formData.place_of_supply || null,
        billing_address: formData.billing_address || null,
        shipping_address: formData.shipping_address || null,
        customer_snapshot_json: customerSnapshot,
        billing_address_snapshot_json: formData.billing_address ? { address: formData.billing_address } : undefined,
        shipping_address_snapshot_json: formData.shipping_address ? { address: formData.shipping_address } : undefined,
        sales_order_id: formData.sales_order_id ? Number(formData.sales_order_id) : null,
        invoice_date: new Date(formData.invoice_date).toISOString(),
        due_date: formData.due_date ? new Date(formData.due_date).toISOString() : new Date(formData.invoice_date).toISOString(),
        status: formData.status || 'DRAFT',
        subtotal: linesTotals.subtotal,
        discount_amount: formData.discount_amount,
        tax_amount: linesTotals.tax_amount,
        shipping_amount: Number(formData.shipping_amount || 0),
        other_charges: Number(formData.other_charges || 0),
        rounding_amount: Number(formData.rounding_amount || 0),
        total_amount: linesTotals.total_amount,
        immediate_payment:
          !isEdit &&
            (formData.auto_post_stock ?? true) &&
            immediatePayment &&
            immediatePayment.payment_mode !== 'CREDIT' &&
            immediatePayment.paid_amount > 0
            ? immediatePayment
            : undefined,
        metadata: {
          post_stock_entry: formData.auto_post_stock ?? true,
          post_ledger_entry: formData.auto_post_stock ?? true,
        },
      },
      lines: validLines.map((l) => {
        const qty = Number(l.quantity) || 1;
        const unitPrice = Number(l.unit_price) || 0;
        const discAmt = Number(l.discount_amount) || 0;
        const discPct = Number(l.discount_percent) || 0;
        const taxAmt = Number(l.tax_amount) || 0;
        const netBase = Math.max(0, qty * unitPrice - discAmt);
        return {
          id: l.id,
          product_id: l.product_id || '1',
          variant_id: l.variant_id || '',
          sku: l.sku || undefined,
          quantity: qty,
          free_qty: Number(l.free_qty) || 0,
          mrp: Number(l.mrp) || 0,
          unit_price: unitPrice,
          discount_type: l.discount_type || (discPct > 0 ? 'PERCENTAGE' : discAmt > 0 ? 'FIXED' : undefined),
          discount_value: l.discount_value ?? (discPct > 0 ? discPct : discAmt > 0 ? discAmt : undefined),
          discount_percent: discPct,
          discount_amount: discAmt,
          tax_rate: Number(l.tax_percent) || 0,
          tax_amount: taxAmt,
          line_total: Number(l.line_total) || Number((netBase + taxAmt).toFixed(2)),
          batch_number: l.batch_code || l.batch_number || undefined,
          batch_code: l.batch_code || l.batch_number || undefined,
          location_id: l.location_id || undefined,
          serial_numbers: Array.isArray(l.serial_numbers) && l.serial_numbers.length > 0 ? l.serial_numbers : undefined,
        };
      }),
    };

    setSaving(true);
    try {
      if (isEdit && id) {
        await updateSalesInvoice(id, payload);
        showToast(`Sales Invoice ${formData.invoice_number || `#${id}`} updated successfully.`, 'success');
      } else {
        const created = await createSalesInvoice(payload);
        handleClearDraft();
        showToast('Sales Invoice created successfully.', 'success');
        navigate(`/sales-invoices?highlightedId=${created?.id || ''}`);
        return;
      }
      onBack();
    } catch (err: any) {
      console.error('Failed to save invoice:', err);
      showToast(
        err.response?.data?.error?.message || (err.response?.data?.message && err.response.data.message !== 'Error' ? err.response.data.message : '') || err.message || 'Failed to save sales invoice.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => {
      if (!isView) handleSave();
    },
    onCancel: onBack,
  });

  return {
    isEdit,
    isView,
    id,
    formData,
    setFormData,
    updateField,
    organisations,
    setOrganisations,
    orgAddresses,
    variants,
    setVariants,
    salesOrders,
    currencies,
    saving,
    loading,
    handleSave,
    handleClearForm,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleAddLine,
    handleOpenAddModal,
    handleOpenEditModal,
    handleRemoveLine,
    handleLineChange,
    handleSelectSalesOrder,
    onBack,
    onEditNavigate: isView ? () => navigate(`/sales-invoices/${id}/edit${location.search || ''}`) : undefined,
    onPaymentRecorded: () => {
      if (id) void loadInvoiceData(id);
    },
    branchBankAccounts,
    branchBanksLoading,
    customerBankAccounts,
    customerBanksLoading,
    onFastPaymentChange,
    isItemModalOpen,
    setIsItemModalOpen,
    editingLineIndex,
    handleSaveModalItem,
    documentSeries,
  };
}
