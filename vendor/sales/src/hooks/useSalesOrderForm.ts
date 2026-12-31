import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  useToast,
  useFormKeyboardShortcuts,
  useFormDraft,
  INDIAN_STATES_GST_OPTIONS,
  useDocumentSeries,
} from '@geeksman/core-ui';
import { useSalesOrderLookup } from './useSalesOrderLookup';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants, fetchCatalogueVariantById, fetchCatalogueCurrencies } from '@geeksman/catalogue';
import {
  verifySalesOrderItems,
  fetchMaxxPDTO,
  fetchMaxxStock,
  VerificationDiscrepancyReport,
} from '../services/maxxerpService';
import { useSalesOrders } from './useSalesOrders';

export interface SalesOrderLine {
  id?: number;
  line_no: number;
  product_id: string;
  product_name_snapshot: string;
  hsn_code_snapshot?: string;
  quantity: number;
  unit_price: number;
  tax_amount: number;
  line_total: number;
  company_id: string;
  variant_id: string;
  sku?: string;
  product_snapshot_json?: any;
}

const formatAddressString = (addr: any) => {
  if (!addr) return '';
  return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country]
    .filter(Boolean)
    .join(', ');
};

const parseAddressSnapshot = (val: any): string => {
  if (!val) return '';
  let obj = val;
  if (typeof val === 'string') {
    try {
      obj = JSON.parse(val);
    } catch {
      return val;
    }
  }
  if (obj && typeof obj === 'object') {
    if (obj.address) return parseAddressSnapshot(obj.address);
    if ('door_no' in obj || 'street' in obj || 'city' in obj) {
      return [obj.door_no, obj.street, obj.landmark, obj.area, obj.city, obj.state, obj.pincode || obj.postal_code, obj.country]
        .filter(Boolean)
        .join(', ');
    }
    if ('address_line1' in obj || 'address_line2' in obj) {
      return [obj.address_line1, obj.address_line2, obj.city, obj.state, obj.postal_code, obj.country]
        .filter(Boolean)
        .join(', ');
    }
    return JSON.stringify(obj);
  }
  return String(val);
};

export function useSalesOrderForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { fetchSalesOrder, fetchSalesOrderByRef } = useSalesOrderLookup();
  const { fetchSalesOrders, createSalesOrder, updateSalesOrder } = useSalesOrders();

  const isEdit = !!id;
  const isView = isEdit && !location.pathname.includes('/edit') && !window.location.hash.includes('/edit');

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [orgAddresses, setOrgAddresses] = useState<any[]>([]);

  const [autoGenerateOrderNumber, setAutoGenerateOrderNumber] = useState(!isEdit);
  const [salesOrderNumber, setSalesOrderNumber] = useState('');
  const documentSeries = useDocumentSeries({
    documentType: 'SALES_ORDER',
    enabled: !isEdit && !isView,
  });
  const [externalReference, setExternalReference] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerNameSnapshot, setCustomerNameSnapshot] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerPan, setCustomerPan] = useState('');
  const [customerRegType, setCustomerRegType] = useState('Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [status, setStatus] = useState('NEW');
  const [fulfillmentStatus, setFulfillmentStatus] = useState('UNFULFILLED');
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [holdReason, setHoldReason] = useState('');
  const [holdNotes, setHoldNotes] = useState('');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [exchangeRate, setExchangeRate] = useState(1.0);
  const [notes, setNotes] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [shippingAmount, setShippingAmount] = useState(0);
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [lines, setLines] = useState<SalesOrderLine[]>([
    {
      line_no: 1,
      product_id: '',
      product_name_snapshot: '',
      quantity: 1,
      unit_price: 0,
      tax_amount: 0,
      line_total: 0,
      company_id: '1',
      variant_id: '',
    },
  ]);

  const [verificationReport, setVerificationReport] = useState<VerificationDiscrepancyReport | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [addressModalType, setAddressModalType] = useState<'BILLING' | 'SHIPPING'>('BILLING');
  const [activeRowIdxForProductCreate, setActiveRowIdxForProductCreate] = useState<number | null>(null);

  const [newAddressLine1, setNewAddressLine1] = useState('');
  const [newAddressLine2, setNewAddressLine2] = useState('');
  const [newAddressCity, setNewAddressCity] = useState('');
  const [newAddressState, setNewAddressState] = useState('');
  const [newAddressPostalCode, setNewAddressPostalCode] = useState('');
  const [newAddressCountry] = useState('India');
  const [newAddressIsDefault] = useState(true);

  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const currentFormState = useMemo(
    () => ({
      autoGenerateOrderNumber,
      salesOrderNumber,
      customerId,
      customerGstin,
      customerPan,
      customerRegType,
      placeOfSupply,
      status,
      fulfillmentStatus,
      paymentStatus,
      holdReason,
      holdNotes,
      currencyCode,
      exchangeRate,
      notes,
      discountAmount,
      shippingAmount,
      billingAddress,
      shippingAddress,
      lines,
    }),
    [
      autoGenerateOrderNumber,
      salesOrderNumber,
      customerId,
      customerGstin,
      customerPan,
      customerRegType,
      placeOfSupply,
      status,
      fulfillmentStatus,
      paymentStatus,
      holdReason,
      holdNotes,
      currencyCode,
      exchangeRate,
      notes,
      discountAmount,
      shippingAmount,
      billingAddress,
      shippingAddress,
      lines,
    ]
  );

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'sales-order-new',
    formData: currentFormState,
    isEdit: isEdit || isView,
    onRestore: (data) => {
      if (data.autoGenerateOrderNumber !== undefined) setAutoGenerateOrderNumber(data.autoGenerateOrderNumber);
      if (data.salesOrderNumber) setSalesOrderNumber(data.salesOrderNumber);
      if (data.customerId) setCustomerId(data.customerId);
      if (data.customerGstin !== undefined) setCustomerGstin(data.customerGstin);
      if (data.customerPan !== undefined) setCustomerPan(data.customerPan);
      if (data.customerRegType !== undefined) setCustomerRegType(data.customerRegType);
      if (data.placeOfSupply !== undefined) setPlaceOfSupply(data.placeOfSupply);
      if (data.status) setStatus(data.status);
      if (data.fulfillmentStatus) setFulfillmentStatus(data.fulfillmentStatus);
      if (data.paymentStatus) setPaymentStatus(data.paymentStatus);
      if (data.holdReason) setHoldReason(data.holdReason);
      if (data.holdNotes) setHoldNotes(data.holdNotes);
      if (data.currencyCode) setCurrencyCode(data.currencyCode);
      if (data.exchangeRate) setExchangeRate(data.exchangeRate);
      if (data.notes) setNotes(data.notes);
      if (data.discountAmount !== undefined) setDiscountAmount(data.discountAmount);
      if (data.shippingAmount !== undefined) setShippingAmount(data.shippingAmount);
      if (data.billingAddress) setBillingAddress(data.billingAddress);
      if (data.shippingAddress) setShippingAddress(data.shippingAddress);
      if (Array.isArray(data.lines) && data.lines.length > 0) setLines(data.lines);
      showToast('Restored unsaved draft successfully', 'info');
    },
  });

  const loadVariants = async (search?: string) => {
    try {
      const res = await fetchCatalogueVariants({ limit: 100, ...(search ? { search } : {}) });
      if (res?.data) {
        setVariants(res.data);
        return res.data as any[];
      }
    } catch (err) {
      console.error(err);
    }
    return [];
  };

  const loadCurrencies = async () => {
    try {
      const res = await fetchCatalogueCurrencies({ limit: 100 });
      const list = res?.data || [];
      setCurrencies(list);
      if (!isEdit && list.length > 0) {
        const inr = list.find((c: any) => c.code === 'INR');
        const base = list.find((c: any) => c.is_base);
        const picked = inr || base;
        if (picked) {
          setCurrencyCode(picked.code);
          setExchangeRate(picked.exchange_rate || 1.0);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const applyOrgTaxFields = (org: any, preserveExisting: boolean) => {
    const gst = (org?.gstin || org?.tax_number?.String || org?.tax_number || org?.statutory_info?.gst || org?.statutory_info?.gstin || '').trim();
    const panVal = (org?.pan || org?.registration_number?.String || org?.registration_number || org?.statutory_info?.pan || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
    const reg = org?.reg_type || org?.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
    let pos = '';
    if (gst.length >= 2) {
      const stateCode = gst.substring(0, 2);
      pos = INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(stateCode))?.label || '';
    }
    if (!preserveExisting || !customerGstin) if (gst) setCustomerGstin(gst);
    if (!preserveExisting || !customerPan) if (panVal) setCustomerPan(panVal);
    if (!preserveExisting || !customerRegType) if (reg) setCustomerRegType(reg);
    if ((!preserveExisting || !placeOfSupply) && pos) setPlaceOfSupply(pos);
  };

  const loadOrgDetailsAndAddresses = async (orgId: string) => {
    try {
      const cachedOrg = organisations.find((o) => String(o.id) === String(orgId));
      if (cachedOrg && !isEdit) applyOrgTaxFields(cachedOrg, false);

      const [addrsRes, fullOrgRes] = await Promise.allSettled([
        organisationService.getOrganisationAddresses(orgId),
        organisationService.getOrganisationById(orgId),
      ]);

      if (fullOrgRes.status === 'fulfilled' && fullOrgRes.value) {
        const fullOrg = fullOrgRes.value;
        setOrganisations((prev) =>
          prev.some((o) => String(o.id) === String(fullOrg.id))
            ? prev.map((o) => (String(o.id) === String(fullOrg.id) ? fullOrg : o))
            : [...prev, fullOrg]
        );
        applyOrgTaxFields(fullOrg, isEdit);
      }

      if (addrsRes.status === 'fulfilled' && Array.isArray(addrsRes.value)) {
        const addrs = addrsRes.value;
        setOrgAddresses(addrs);
        if (!isEdit && addrs.length > 0) {
          const billing = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
          const shipping = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
          if (!billingAddress && billing) setBillingAddress(formatAddressString(billing));
          if (!shippingAddress && shipping) setShippingAddress(formatAddressString(shipping));
        }
      } else {
        setOrgAddresses([]);
      }
    } catch (err) {
      console.error(err);
      setOrgAddresses([]);
    }
  };

  useEffect(() => {
    organisationService.fetchOrganisations({ page: 1, limit: 1000 }).then((list) => {
      if (Array.isArray(list)) setOrganisations(list);
    }).catch(console.error);
    void loadVariants();
    void loadCurrencies();
  }, []);

  useEffect(() => {
    if (customerId) {
      void loadOrgDetailsAndAddresses(customerId);
    } else {
      setOrgAddresses([]);
    }
  }, [customerId]);

  useEffect(() => {
    if (!isEdit || !id) return;
    const loadOrder = async () => {
      setLoading(true);
      try {
        let data = await fetchSalesOrder(id);
        if (!data) data = await fetchSalesOrderByRef(id);
        if (!data) {
          const searchRes = await fetchSalesOrders({ search: id, limit: 1 });
          const found = searchRes?.data?.[0];
          if (found?.id) data = await fetchSalesOrder(String(found.id));
        }
        const order = data?.order || data;
        const linesRes = data?.lines || [];
        if (order) {
          setSalesOrderNumber(order.order_number || '');
          setExternalReference(order.external_reference || order.externalReference || order.reference_id || '');
          setAutoGenerateOrderNumber(false);
          setCustomerId(String(order.customer_id || ''));
          setCustomerNameSnapshot(order.customer_name_snapshot || order.customer_name || '');
          if (order.customer_snapshot_json) {
            try {
              const snap = typeof order.customer_snapshot_json === 'string' ? JSON.parse(order.customer_snapshot_json) : order.customer_snapshot_json;
              if (snap?.gstin) setCustomerGstin(snap.gstin);
              if (snap?.pan) setCustomerPan(snap.pan);
              if (snap?.reg_type) setCustomerRegType(snap.reg_type);
              if (snap?.place_of_supply) setPlaceOfSupply(snap.place_of_supply);
            } catch {}
          }
          setStatus(order.status || 'NEW');
          setFulfillmentStatus(order.fulfillment_status || 'UNFULFILLED');
          setPaymentStatus(order.payment_status || 'UNPAID');
          setHoldReason(order.hold_reason || '');
          setHoldNotes(order.hold_notes || '');
          setCurrencyCode(order.currency_code || 'INR');
          setExchangeRate(order.exchange_rate || 1.0);
          setNotes(order.notes || '');
          setDiscountAmount(order.discount_amount || 0);
          setShippingAmount(order.shipping_amount || 0);
          if (order.billing_address_snapshot_json) setBillingAddress(parseAddressSnapshot(order.billing_address_snapshot_json));
          if (order.shipping_address_snapshot_json) setShippingAddress(parseAddressSnapshot(order.shipping_address_snapshot_json));
          if (Array.isArray(linesRes) && linesRes.length > 0) setLines(linesRes);

          const uniqueVariantIds = Array.from(new Set(linesRes.map((l: any) => l.variant_id).filter(Boolean)));
          if (uniqueVariantIds.length > 0) {
            const loaded = await Promise.all(uniqueVariantIds.map((vid) => fetchCatalogueVariantById(String(vid))));
            const validVars = loaded.filter(Boolean);
            setVariants((prev) => {
              const next = [...prev];
              validVars.forEach((v) => {
                if (!next.some((x) => String(x.id) === String(v.id))) next.push(v);
              });
              return next;
            });
          }
        }
      } catch {
        showToast('Failed to load sales order', 'error');
      } finally {
        setLoading(false);
      }
    };
    void loadOrder();
  }, [id, isEdit]);

  const calculatedSubtotal = useMemo(() => lines.reduce((acc, line) => acc + Number(line.quantity) * Number(line.unit_price), 0), [lines]);
  const calculatedTaxTotal = useMemo(() => lines.reduce((acc, line) => acc + (Number(line.tax_amount) || 0), 0), [lines]);
  const calculatedTotalAmount = useMemo(
    () => Math.max(0, calculatedSubtotal + calculatedTaxTotal + Number(shippingAmount) - Number(discountAmount)),
    [calculatedSubtotal, calculatedTaxTotal, shippingAmount, discountAmount]
  );

  const performNavigateBack = () => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/sales-orders?${currentParams.toString()}`);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    performNavigateBack();
  };

  const executeSaveOrder = async (linesToSave: SalesOrderLine[]) => {
    try {
      const selectedOrg = organisations.find((o) => String(o.id) === customerId);
      const subtotal = linesToSave.reduce((acc, curr) => acc + Number(curr.quantity) * Number(curr.unit_price), 0);
      const taxTotal = linesToSave.reduce((acc, curr) => acc + (Number(curr.tax_amount) || 0), 0);
      const totalAmount = Math.max(0, subtotal - Number(discountAmount) + taxTotal + Number(shippingAmount));
      const orderNumToSave = autoGenerateOrderNumber ? undefined : salesOrderNumber.trim() || undefined;

      const payload = {
        order: {
          order_number: orderNumToSave,
          series_id: documentSeries.selectedSeriesId || undefined,
          series_code: documentSeries.selectedSeriesCode || undefined,
          company_id: '1',
          branch_id: '1',
          customer_id: String(customerId),
          customer_name_snapshot: selectedOrg ? selectedOrg.name : '',
          customer_snapshot_json: JSON.stringify({
            id: customerId,
            name: selectedOrg ? selectedOrg.name : '',
            gstin: customerGstin,
            pan: customerPan,
            reg_type: customerRegType,
            place_of_supply: placeOfSupply,
          }),
          status,
          fulfillment_status: fulfillmentStatus,
          payment_status: paymentStatus,
          hold_reason: status === 'ON_HOLD' ? holdReason || undefined : undefined,
          hold_notes: status === 'ON_HOLD' ? holdNotes || undefined : undefined,
          currency_code: currencyCode || 'INR',
          exchange_rate: Number(exchangeRate) || 1.0,
          subtotal,
          discount_amount: Number(discountAmount),
          tax_amount: taxTotal,
          shipping_amount: Number(shippingAmount),
          total_amount: totalAmount,
          notes: notes || undefined,
          billing_address_snapshot_json: billingAddress ? JSON.stringify({ address: billingAddress }) : undefined,
          shipping_address_snapshot_json: shippingAddress ? JSON.stringify({ address: shippingAddress }) : undefined,
        },
        lines: linesToSave,
      };

      let savedId = id;
      if (isEdit && id) {
        await updateSalesOrder(id, payload);
        showToast('Sales order updated successfully', 'success');
      } else {
        const res = await createSalesOrder(payload);
        savedId = res?.data?.id || res?.data?.order?.id || 'new';
        showToast('Sales order created successfully', 'success');
      }
      setIsDirty(false);
      handleClearDraft();
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', String(savedId));
      navigate(`/sales-orders?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save sales order', 'error');
    }
  };

  const handleSave = async () => {
    if (!customerId) {
      showToast('Please select a customer', 'error');
      return;
    }
    if (lines.length === 0 || !lines.some((l) => l.variant_id)) {
      showToast('Please add at least one line item with a selected product', 'error');
      return;
    }
    if (!autoGenerateOrderNumber && !salesOrderNumber.trim() && !isEdit) {
      showToast('Please enter a sales order number or select auto-generate', 'error');
      return;
    }
    setIsVerifying(true);
    try {
      const selectedOrg = organisations.find((o) => String(o.id) === customerId);
      const accountId = selectedOrg?.internal_code || selectedOrg?.code || undefined;
      const targets = lines
        .map((l, idx) => {
          const v = variants.find((vr) => String(vr.id) === String(l.variant_id));
          return {
            itemIndex: idx,
            itemName: l.product_name_snapshot || v?.name || `Item #${idx + 1}`,
            sku: l.sku || v?.sku_code || '',
            externalId: v?.external_id || l.product_snapshot_json?.external_id,
            enteredRate: l.unit_price,
            orderQty: l.quantity,
          };
        })
        .filter((t) => !!t.externalId);
      if (targets.length > 0) {
        const report = await verifySalesOrderItems(targets, accountId);
        if (report.hasDiscrepancies) {
          setVerificationReport(report);
          setShowVerificationModal(true);
          setIsVerifying(false);
          return;
        }
      }
    } catch (err) {
      console.warn('MaxxERP pre-order verification check skipped on error:', err);
    } finally {
      setIsVerifying(false);
    }
    await executeSaveOrder(lines);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    void handleSave();
  };

  const handleApplyLiveRatesAndProceed = async () => {
    setShowVerificationModal(false);
    if (!verificationReport) {
      await executeSaveOrder(lines);
      return;
    }
    const updatedLines = lines.map((line) => {
      const v = variants.find((vr) => String(vr.id) === String(line.variant_id));
      const extId = v?.external_id || line.product_snapshot_json?.external_id;
      const pdto = extId ? verificationReport.livePdtoMap[String(extId)] : null;
      if (pdto && pdto.SalesRate > 0) {
        const newPrice = pdto.SalesRate;
        const taxRate = pdto.IGSTRate || pdto.Tax1Rate + pdto.Tax2Rate || 0;
        const taxAmount = (line.quantity * newPrice * taxRate) / 100;
        return { ...line, unit_price: newPrice, tax_amount: taxAmount, line_total: line.quantity * newPrice + taxAmount };
      }
      return line;
    });
    setLines(updatedLines);
    await executeSaveOrder(updatedLines);
  };

  const handleProceedAsIs = async () => {
    setShowVerificationModal(false);
    await executeSaveOrder(lines);
  };

  const handleVariantCreated = async (newVariantId?: string) => {
    const latest = await loadVariants();
    const picked = newVariantId ? latest.find((v) => String(v.id) === String(newVariantId)) : null;
    if (picked) {
      const price = Number(picked.sale_price || 0);
      if (activeRowIdxForProductCreate !== null) {
        setLines((prev) =>
          prev.map((row, idx) =>
            idx === activeRowIdxForProductCreate
              ? { ...row, variant_id: String(picked.id), product_id: String(picked.product_id || ''), product_name_snapshot: picked.name, sku: picked.sku_code || '', quantity: 1, unit_price: price, tax_amount: 0, line_total: price }
              : row
          )
        );
      } else {
        setLines((prev) => [
          ...prev,
          { line_no: prev.length + 1, variant_id: String(picked.id), product_id: String(picked.product_id || ''), product_name_snapshot: picked.name, sku: picked.sku_code || '', quantity: 1, unit_price: price, tax_amount: 0, line_total: price, company_id: '1' },
        ]);
      }
    }
    setShowAddProductModal(false);
    setActiveRowIdxForProductCreate(null);
  };

  const handleQuickAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return;
    try {
      await organisationService.saveOrganisationAddress(customerId, {
        type: addressModalType,
        address_line1: newAddressLine1,
        address_line2: newAddressLine2,
        city: newAddressCity,
        state: newAddressState,
        postal_code: newAddressPostalCode,
        country: newAddressCountry,
        is_default: newAddressIsDefault,
      });
      await loadOrgDetailsAndAddresses(customerId);
      setShowAddAddressModal(false);
      setNewAddressLine1('');
      setNewAddressLine2('');
      setNewAddressCity('');
      setNewAddressState('');
      setNewAddressPostalCode('');
      showToast('Address quick-added successfully', 'success');
    } catch {
      showToast('Failed to create address', 'error');
    }
  };

  useFormKeyboardShortcuts({ onSave: () => { void handleSave(); }, onCancel: handleCancel });

  const handleSpreadsheetChange = (newData: any[]) => {
    let snapMessage = '';
    const createRequestIdx = newData.findIndex((row) => row.variant_id === 'CREATE_NEW_PRODUCT');
    if (createRequestIdx !== -1) {
      setActiveRowIdxForProductCreate(createRequestIdx);
      setShowAddProductModal(true);
      return;
    }
    const updatedData = newData.map((row, idx) => {
      const oldRow = lines[idx];
      const variant = variants.find((v) => String(v.id) === String(row.variant_id));
      let rawQty = Number(row.quantity);
      if (isNaN(rawQty) || rawQty <= 0) rawQty = 1;
      let qty = rawQty;
      if (variant) {
        const packings = Array.isArray(variant.packings) ? variant.packings : [];
        if (packings.length > 0) {
          const defaultPkg = packings.find((p: any) => p.is_default) || packings[0];
          const step = defaultPkg && defaultPkg.size > 0 ? defaultPkg.size : 1;
          qty = Math.max(step, Math.round(rawQty / step) * step);
          if (qty !== rawQty) snapMessage = `Quantity adjusted to match packing multiple (${step}) for ${variant.name}`;
        }
      }
      let price = Math.max(0, Number(row.unit_price) || 0);
      const tax = Math.max(0, Number(row.tax_amount) || 0);
      if (variant && (!oldRow || String(oldRow.variant_id) !== String(variant.id))) {
        if (price === 0 && variant.sale_price) price = Number(variant.sale_price);
        if (variant.external_id) {
          const selectedOrg = organisations.find((o) => String(o.id) === customerId);
          const accountId = selectedOrg?.internal_code || selectedOrg?.code || 0;
          fetchMaxxPDTO(variant.external_id, accountId).then((pdto) => {
            if (pdto && pdto.SalesRate > 0) {
              setLines((prev) =>
                prev.map((l, lIdx) => {
                  if (lIdx === idx && String(l.variant_id) === String(variant.id)) {
                    const livePrice = pdto.SalesRate;
                    const taxRate = pdto.IGSTRate || pdto.Tax1Rate + pdto.Tax2Rate || 0;
                    const taxAmt = (l.quantity * livePrice * taxRate) / 100;
                    return { ...l, unit_price: livePrice, tax_amount: taxAmt, line_total: l.quantity * livePrice + taxAmt, hsn_code_snapshot: pdto.HSNCode || l.hsn_code_snapshot };
                  }
                  return l;
                })
              );
            }
          }).catch(() => {});
        }
      }
      return {
        ...row,
        product_id: variant ? String(variant.product_id || '') : row.product_id || '',
        product_name_snapshot: variant ? variant.name : row.product_name_snapshot || '',
        sku: variant ? variant.sku_code : row.sku || '',
        hsn_code_snapshot: variant?.hsn || variant?.hsn_code || row.hsn_code_snapshot || '',
        quantity: qty,
        unit_price: price,
        tax_amount: tax,
        line_total: qty * price + tax,
      };
    });
    if (snapMessage) showToast(snapMessage, 'info');
    setLines(updatedData);
    setIsDirty(true);
  };

  const handleAddRow = () => {
    setLines((prev) => [
      ...prev,
      { line_no: prev.length + 1, product_id: '', product_name_snapshot: '', quantity: 1, unit_price: 0, tax_amount: 0, line_total: 0, company_id: '1', variant_id: '' },
    ]);
    setIsDirty(true);
  };

  const handleRemoveRow = (index: number) => {
    if (lines.length <= 1) {
      setLines([{ line_no: 1, product_id: '', product_name_snapshot: '', quantity: 1, unit_price: 0, tax_amount: 0, line_total: 0, company_id: '1', variant_id: '' }]);
      return;
    }
    setLines(lines.filter((_, idx) => idx !== index).map((line, idx) => ({ ...line, line_no: idx + 1 })));
    setIsDirty(true);
  };

  const handleSearchVariants = (term: string) => {
    void fetchCatalogueVariants({ search: term, limit: 50 }).then((data) => {
      const list = data?.data || [];
      setVariants((prev) => {
        const next = [...prev];
        list.forEach((v: any) => {
          if (!next.some((x) => String(x.id) === String(v.id))) next.push(v);
        });
        return next;
      });
      const selectedOrg = organisations.find((o) => String(o.id) === customerId);
      const accountId = selectedOrg?.internal_code || selectedOrg?.code || 0;
      list.forEach((v: any) => {
        if (v.external_id) {
          fetchMaxxPDTO(v.external_id, accountId).catch(() => {});
          fetchMaxxStock(v.external_id).catch(() => {});
        }
      });
    });
  };

  return {
    id,
    isEdit,
    isView,
    loading,
    isVerifying,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    organisations,
    variants,
    currencies,
    orgAddresses,
    autoGenerateOrderNumber,
    setAutoGenerateOrderNumber,
    salesOrderNumber,
    setSalesOrderNumber,
    documentSeries,
    externalReference,
    customerId,
    setCustomerId,
    customerNameSnapshot,
    customerGstin,
    setCustomerGstin,
    customerPan,
    setCustomerPan,
    customerRegType,
    setCustomerRegType,
    placeOfSupply,
    setPlaceOfSupply,
    status,
    setStatus,
    fulfillmentStatus,
    setFulfillmentStatus,
    paymentStatus,
    setPaymentStatus,
    holdReason,
    setHoldReason,
    holdNotes,
    setHoldNotes,
    currencyCode,
    setCurrencyCode,
    exchangeRate,
    setExchangeRate,
    notes,
    setNotes,
    discountAmount,
    setDiscountAmount,
    shippingAmount,
    setShippingAmount,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    lines,
    setIsDirty,
    calculatedSubtotal,
    calculatedTaxTotal,
    calculatedTotalAmount,
    verificationReport,
    showVerificationModal,
    setShowVerificationModal,
    showChatDrawer,
    setShowChatDrawer,
    showDiscardConfirm,
    setShowDiscardConfirm,
    performNavigateBack,
    showAddProductModal,
    setShowAddProductModal,
    showAddAddressModal,
    setShowAddAddressModal,
    addressModalType,
    setAddressModalType,
    newAddressLine1,
    setNewAddressLine1,
    newAddressLine2,
    setNewAddressLine2,
    newAddressCity,
    setNewAddressCity,
    newAddressState,
    setNewAddressState,
    newAddressPostalCode,
    setNewAddressPostalCode,
    handleCancel,
    handleSubmit,
    handleSave,
    handleApplyLiveRatesAndProceed,
    handleProceedAsIs,
    handleVariantCreated,
    handleQuickAddAddress,
    handleSpreadsheetChange,
    handleAddRow,
    handleRemoveRow,
    handleSearchVariants,
    formatAddressString,
    navigateToEdit: () => navigate(`/sales-orders/${id}/edit${window.location.search}`),
    navigateToOrg: () => customerId && navigate(`/contacts-organisations/${customerId}/360`),
    navigateToNewCustomer: () => navigate('/contacts-organisations/new'),
    navigateToVariant: (variantId: string) => navigate(`/variants/${variantId}`),
    onOrgSynced: (syncedOrgData: any) => {
      setOrganisations((prev) => [syncedOrgData, ...prev.filter((o) => String(o.id) !== String(syncedOrgData.id))]);
      setCustomerId(String(syncedOrgData.id));
      setIsDirty(true);
    },
  };
}
