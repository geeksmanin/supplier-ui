import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  type SelectAsyncConfig,
  useToast,
  useFormDraft,
  useDocumentSeries,
  INDIAN_STATES_GST_OPTIONS,
} from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants, fetchCatalogueCurrencies } from '@geeksman/catalogue';
import { getCurrencySymbol } from '../utils/currency';
import { useSalesOrders } from './useSalesOrders';

export interface SalesOrderMobileLineItem {
  id?: number;
  line_no: number;
  variant_id: string;
  product_id?: string;
  product_name_snapshot?: string;
  quantity: number;
  unit_price: number;
  tax_amount: number;
  line_total: number;
  company_id?: string;
}

export interface UseSalesOrderMobileFormOptions {
  onClose?: () => void;
  onSuccess?: () => void;
  orderId?: number | string;
}

export function useSalesOrderMobileForm({ onClose, onSuccess, orderId }: UseSalesOrderMobileFormOptions) {
  const { showToast } = useToast();
  const { createSalesOrder, updateSalesOrder } = useSalesOrders();
  const isEdit = Boolean(orderId);
  const documentSeries = useDocumentSeries({ documentType: 'SALES_ORDER', enabled: !isEdit });

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [saving, setSaving] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [customerNameSnapshot] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerPan, setCustomerPan] = useState('');
  const [customerRegType, setCustomerRegType] = useState('Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [exchangeRate, setExchangeRate] = useState(1.0);
  const [status, setStatus] = useState('NEW');
  const [fulfillmentStatus, setFulfillmentStatus] = useState('UNFULFILLED');
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [shippingAmount, setShippingAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<SalesOrderMobileLineItem[]>([
    {
      line_no: 1,
      variant_id: '',
      product_name_snapshot: '',
      quantity: 1,
      unit_price: 0,
      tax_amount: 0,
      line_total: 0,
      company_id: '1',
    },
  ]);

  const currentFormState = useMemo(() => ({
    customerId,
    customerGstin,
    customerPan,
    customerRegType,
    placeOfSupply,
    orderNumber,
    orderDate,
    currencyCode,
    exchangeRate,
    status,
    fulfillmentStatus,
    paymentStatus,
    billingAddress,
    shippingAddress,
    discountAmount,
    shippingAmount,
    notes,
    lines,
  }), [
    customerId,
    customerGstin,
    customerPan,
    customerRegType,
    placeOfSupply,
    orderNumber,
    orderDate,
    currencyCode,
    exchangeRate,
    status,
    fulfillmentStatus,
    paymentStatus,
    billingAddress,
    shippingAddress,
    discountAmount,
    shippingAmount,
    notes,
    lines,
  ]);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'sales-order-mobile-new',
    formData: currentFormState,
    isEdit,
    onRestore: (data) => {
      if (data.customerId) setCustomerId(data.customerId);
      if (data.customerGstin !== undefined) setCustomerGstin(data.customerGstin);
      if (data.customerPan !== undefined) setCustomerPan(data.customerPan);
      if (data.customerRegType !== undefined) setCustomerRegType(data.customerRegType);
      if (data.placeOfSupply !== undefined) setPlaceOfSupply(data.placeOfSupply);
      if (data.orderNumber) setOrderNumber(data.orderNumber);
      if (data.orderDate) setOrderDate(data.orderDate);
      if (data.currencyCode) setCurrencyCode(data.currencyCode);
      if (data.exchangeRate !== undefined) setExchangeRate(data.exchangeRate);
      if (data.status) setStatus(data.status);
      if (data.fulfillmentStatus) setFulfillmentStatus(data.fulfillmentStatus);
      if (data.paymentStatus) setPaymentStatus(data.paymentStatus);
      if (data.billingAddress) setBillingAddress(data.billingAddress);
      if (data.shippingAddress) setShippingAddress(data.shippingAddress);
      if (data.discountAmount !== undefined) setDiscountAmount(data.discountAmount);
      if (data.shippingAmount !== undefined) setShippingAmount(data.shippingAmount);
      if (data.notes) setNotes(data.notes);
      if (Array.isArray(data.lines) && data.lines.length > 0) setLines(data.lines);
      showToast('Restored unsaved draft successfully', 'info');
    },
  });

  useEffect(() => {
    const loadMetadata = async () => {
      setLoadingMeta(true);
      try {
        const [orgRes, varRes, currRes] = await Promise.allSettled([
          organisationService.fetchOrganisations({ page: 1, limit: 1000 }),
          fetchCatalogueVariants({ limit: 200 }),
          fetchCatalogueCurrencies({ limit: 100 }),
        ]);
        if (orgRes.status === 'fulfilled' && Array.isArray(orgRes.value)) {
          setOrganisations(orgRes.value);
        }
        if (varRes.status === 'fulfilled' && varRes.value?.data) {
          setVariants(varRes.value.data);
        }
        if (currRes.status === 'fulfilled' && currRes.value?.data) {
          setCurrencies(currRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load form metadata:', err);
      } finally {
        setLoadingMeta(false);
      }
    };
    loadMetadata();
  }, []);

  const handleCustomerChange = useCallback(async (orgId: string) => {
    setCustomerId(orgId);
    if (!orgId) {
      setBillingAddress('');
      setShippingAddress('');
      setCustomerGstin('');
      setCustomerPan('');
      setCustomerRegType('Regular');
      setPlaceOfSupply('');
      return;
    }
    try {
      const selectedOrg = organisations.find(o => String(o.id) === String(orgId));
      const gst = String(selectedOrg?.gstin || selectedOrg?.tax_number?.String || selectedOrg?.tax_number || selectedOrg?.statutory_info?.gst || '').trim();
      let panVal = String(selectedOrg?.pan || selectedOrg?.registration_number?.String || selectedOrg?.registration_number || selectedOrg?.statutory_info?.pan || '').trim();
      if (!panVal && gst.length >= 12) panVal = gst.substring(2, 12);
      const reg = selectedOrg?.reg_type || selectedOrg?.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
      let pos = '';
      if (gst.length >= 2) {
        const stateCode = gst.substring(0, 2);
        pos = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label || '';
      }
      setCustomerGstin(gst);
      setCustomerPan(panVal);
      setCustomerRegType(reg);
      if (pos) setPlaceOfSupply(pos);

      const [addrRes, orgRes] = await Promise.allSettled([
        organisationService.getOrganisationAddresses(orgId),
        organisationService.getOrganisationById(orgId),
      ]);

      if (orgRes.status === 'fulfilled' && orgRes.value) {
        const fullOrg: any = orgRes.value;
        const freshGst = String(fullOrg.gstin || fullOrg.tax_number?.String || fullOrg.tax_number || fullOrg.statutory_info?.gst || fullOrg.statutory_info?.gstin || gst).trim();
        const freshPan = String(fullOrg.pan || fullOrg.registration_number?.String || fullOrg.registration_number || fullOrg.statutory_info?.pan || (freshGst.length >= 12 ? freshGst.substring(2, 12) : '') || panVal).trim();
        const freshReg = fullOrg.reg_type || fullOrg.statutory_info?.registration_type || (freshGst ? 'Regular' : 'Unregistered');
        if (freshGst) setCustomerGstin(freshGst);
        if (freshPan) setCustomerPan(freshPan);
        if (freshReg) setCustomerRegType(freshReg);
        if (freshGst.length >= 2) {
          const stateCode = freshGst.substring(0, 2);
          const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
          if (matched) setPlaceOfSupply(matched);
        }
      }

      if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value) && addrRes.value.length > 0) {
        const addrs = addrRes.value;
        const formatAddr = (a: any) => [a.address_line1, a.address_line2, a.city, a.state, a.postal_code, a.country].filter(Boolean).join(', ');
        const billing = addrs.find((a: any) => a.type === 'BILLING' && a.is_default) || addrs.find((a: any) => a.type === 'BILLING') || addrs[0];
        const shipping = addrs.find((a: any) => a.type === 'SHIPPING' && a.is_default) || addrs.find((a: any) => a.type === 'SHIPPING') || addrs[0];
        if (billing) setBillingAddress(formatAddr(billing));
        if (shipping) setShippingAddress(formatAddr(shipping));
      }
    } catch (e) {
      console.warn('Failed to load customer details:', e);
    }
  }, [organisations]);

  const handleGstinChange = useCallback((rawVal: string) => {
    const val = rawVal.toUpperCase();
    setCustomerGstin(val);
    if (!customerPan && val.length >= 12) {
      setCustomerPan(val.substring(2, 12));
    }
    if (val.length >= 2) {
      const stateCode = val.substring(0, 2);
      const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
      if (matched) setPlaceOfSupply(matched);
    }
  }, [customerPan]);

  const handleAddLine = useCallback(() => {
    setLines(prev => [
      ...prev,
      {
        line_no: prev.length + 1,
        variant_id: '',
        product_name_snapshot: '',
        quantity: 1,
        unit_price: 0,
        tax_amount: 0,
        line_total: 0,
        company_id: '1',
      },
    ]);
  }, []);

  const handleRemoveLine = useCallback((index: number) => {
    setLines(prev => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index).map((l, i) => ({ ...l, line_no: i + 1 }))));
  }, []);

  const handleLineVariantChange = useCallback((index: number, variantId: string) => {
    const v = variants.find(item => String(item.id) === String(variantId));
    const price = Number(v?.sale_price || v?.price || v?.retail_price || v?.standard_price || v?.cost_price || 0);
    const pName = v?.variant_name || v?.name || v?.product?.name || v?.product_name || 'Product';
    const taxRate = Number(v?.tax_rate || v?.tax_percent || 18);
    const taxAmt = (price * 1 * taxRate) / 100;
    const total = price + taxAmt;

    setLines(prev => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        variant_id: variantId,
        product_id: v?.product_id ? String(v.product_id) : '',
        product_name_snapshot: pName,
        unit_price: price,
        tax_amount: taxAmt,
        line_total: total,
      };
      return copy;
    });
  }, [variants]);

  const handleLineQtyChange = useCallback((index: number, qty: number) => {
    const q = Math.max(1, qty);
    setLines(prev => {
      const copy = [...prev];
      const item = copy[index];
      const lineSub = item.unit_price * q;
      const taxAmt = (lineSub * 18) / 100;
      copy[index] = { ...item, quantity: q, tax_amount: taxAmt, line_total: lineSub + taxAmt };
      return copy;
    });
  }, []);

  const handleLinePriceChange = useCallback((index: number, price: number) => {
    const p = Math.max(0, price);
    setLines(prev => {
      const copy = [...prev];
      const item = copy[index];
      const lineSub = p * item.quantity;
      const taxAmt = (lineSub * 18) / 100;
      copy[index] = { ...item, unit_price: p, tax_amount: taxAmt, line_total: lineSub + taxAmt };
      return copy;
    });
  }, []);

  const subtotal = useMemo(() => lines.reduce((acc, l) => acc + l.unit_price * l.quantity, 0), [lines]);
  const taxTotal = useMemo(() => lines.reduce((acc, l) => acc + (l.tax_amount || 0), 0), [lines]);
  const grandTotal = Math.max(0, subtotal + taxTotal + Number(shippingAmount || 0) - Number(discountAmount || 0));
  const currencySymbol = getCurrencySymbol(currencyCode);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      showToast('Please select a customer', 'error');
      return;
    }
    const validLines = lines.filter(l => l.variant_id);
    if (validLines.length === 0) {
      showToast('Please add at least one product line item', 'error');
      return;
    }

    setSaving(true);
    try {
      const selectedOrg = organisations.find(o => String(o.id) === String(customerId));
      const payload: any = {
        customer_id: customerId,
        customer_name_snapshot: selectedOrg?.name || selectedOrg?.legal_name || `Customer #${customerId}`,
        customer_snapshot_json: {
          id: customerId,
          name: selectedOrg?.name || selectedOrg?.legal_name || `Customer #${customerId}`,
          gstin: customerGstin,
          pan: customerPan,
          reg_type: customerRegType,
          place_of_supply: placeOfSupply,
        },
        order_date: orderDate ? new Date(orderDate).toISOString() : new Date().toISOString(),
        currency_code: currencyCode,
        exchange_rate: exchangeRate,
        status: status || 'NEW',
        fulfillment_status: fulfillmentStatus || 'UNFULFILLED',
        payment_status: paymentStatus || 'UNPAID',
        billing_address: billingAddress,
        shipping_address: shippingAddress,
        discount_amount: Number(discountAmount || 0),
        shipping_amount: Number(shippingAmount || 0),
        subtotal,
        tax_amount: taxTotal,
        total_amount: grandTotal,
        notes,
        lines: validLines.map(l => ({
          variant_id: l.variant_id,
          product_id: l.product_id,
          product_name_snapshot: l.product_name_snapshot,
          quantity: Number(l.quantity),
          unit_price: Number(l.unit_price),
          tax_amount: Number(l.tax_amount),
          line_total: Number(l.line_total),
          company_id: '1',
        })),
      };
      if (orderNumber.trim()) payload.order_number = orderNumber.trim();
      if (!isEdit && documentSeries.selectedSeriesId) {
        payload.series_id = documentSeries.selectedSeriesId;
        if (documentSeries.selectedSeries?.series_code) {
          payload.series_code = documentSeries.selectedSeries.series_code;
        }
      }

      if (isEdit && orderId) {
        await updateSalesOrder(orderId, payload);
        showToast('Sales order updated successfully', 'success');
      } else {
        await createSalesOrder(payload);
        await handleClearDraft();
        showToast('Sales order created successfully', 'success');
      }
      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (err: any) {
      console.error('Failed to save sales order:', err);
      showToast(err.response?.data?.message || 'Failed to save sales order', 'error');
    } finally {
      setSaving(false);
    }
  }, [
    customerId, lines, organisations, customerGstin, customerPan, customerRegType, placeOfSupply,
    orderDate, currencyCode, exchangeRate, status, fulfillmentStatus, paymentStatus,
    billingAddress, shippingAddress, discountAmount, shippingAmount, subtotal, taxTotal,
    grandTotal, notes, orderNumber, isEdit, orderId, documentSeries.selectedSeriesId, documentSeries.selectedSeries, updateSalesOrder, createSalesOrder,
    handleClearDraft, showToast, onSuccess, onClose,
  ]);

  const customerOptions = useMemo(() => {
    const list = organisations.map((org: any) => ({
      label: org.name || org.legal_name || `Org #${org.id}`,
      value: String(org.id),
    }));
    if (customerId && !list.some(item => item.value === String(customerId))) {
      list.unshift({ value: String(customerId), label: customerNameSnapshot || `Customer #${customerId}` });
    }
    return list;
  }, [organisations, customerId, customerNameSnapshot]);

  const variantOptions = useMemo(() => variants.map((v: any) => {
    const pName = v.product?.name || v.product_name || 'Product';
    const vName = v.variant_name || v.name || v.sku_code || v.sku || `Variant #${v.id}`;
    const sku = v.sku_code || v.sku;
    return { label: `${pName} - ${vName}${sku ? ` (${sku})` : ''}`, value: String(v.id) };
  }), [variants]);

  const asyncCustomerConfig: SelectAsyncConfig = useMemo(() => ({
    url: '/contacts/organisations',
    searchParam: 'search',
    params: { limit: 50 },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (resBody: any) => {
      const data = resBody?.data || (Array.isArray(resBody) ? resBody : []);
      const list = Array.isArray(data) ? data : [data];
      setOrganisations(prev => {
        const next = [...prev];
        list.forEach((org: any) => {
          if (org && org.id && !next.some(x => String(x.id) === String(org.id))) next.push(org);
        });
        return next;
      });
      return list.map((org: any) => ({ value: String(org.id), label: org.name || org.legal_name || `Org #${org.id}`, meta: org }));
    },
  }), []);

  const asyncVariantConfig: SelectAsyncConfig = useMemo(() => ({
    url: '/catalogue/variants',
    searchParam: 'search',
    params: { limit: 50 },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (resBody: any) => {
      const data = resBody?.data || (Array.isArray(resBody) ? resBody : []);
      const list = Array.isArray(data) ? data : [data];
      setVariants(prev => {
        const next = [...prev];
        list.forEach((v: any) => {
          if (v && v.id && !next.some(x => String(x.id) === String(v.id))) next.push(v);
        });
        return next;
      });
      return list.map((v: any) => {
        const pName = v.product?.name || v.product_name || v.name || 'Product';
        const vName = v.variant_name || v.name || v.sku_code || v.sku || `Variant #${v.id}`;
        const sku = v.sku_code || v.sku;
        return { value: String(v.id), label: `${pName} - ${vName}${sku ? ` (${sku})` : ''}`, meta: v };
      });
    },
  }), []);

  const currencyOptions = useMemo(() => (currencies.length > 0 ? currencies : [{ code: 'INR', symbol: '₹' }]).map((c: any) => ({
    label: `${c.code || c.currency_code} (${c.symbol || '₹'})`,
    value: c.code || c.currency_code,
  })), [currencies]);

  return {
    isEdit,
    loadingMeta,
    saving,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    customerId,
    customerGstin,
    customerPan,
    setCustomerPan,
    customerRegType,
    placeOfSupply,
    orderDate,
    setOrderDate,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    lines,
    discountAmount,
    setDiscountAmount,
    shippingAmount,
    setShippingAmount,
    notes,
    setNotes,
    subtotal,
    taxTotal,
    grandTotal,
    currencySymbol,
    customerOptions,
    variantOptions,
    currencyOptions,
    documentSeries,
    customerSelectProps: { async: asyncCustomerConfig },
    variantSelectProps: { async: asyncVariantConfig },
    handleCustomerChange,
    handleGstinChange,
    handleAddLine,
    handleRemoveLine,
    handleLineVariantChange,
    handleLineQtyChange,
    handleLinePriceChange,
    handleSubmit,
  };
}
