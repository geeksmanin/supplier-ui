import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import { SalesInvoiceLineItem } from '../components/SalesInvoiceFormPage.types';
import { useInvoiceItemModalStock } from './useInvoiceItemModalStock';

export interface UseInvoiceItemModalParams {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: SalesInvoiceLineItem) => void;
  initialItem?: SalesInvoiceLineItem | null;
  variants: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  editIndex?: number | null;
}

export function useInvoiceItemModal({
  isOpen,
  onClose,
  onSave,
  initialItem,
  variants,
  setVariants,
  editIndex,
}: UseInvoiceItemModalParams) {
  const { showToast } = useToast();
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [sku, setSku] = useState<string>('');
  const [hsn, setHsn] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [taxPercent, setTaxPercent] = useState<number>(0);
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [lineTotal, setLineTotal] = useState<number>(0);
  const [productId, setProductId] = useState<string>('');
  const [batchCode, setBatchCode] = useState<string>('');
  const [locationId, setLocationId] = useState<string>('');
  const [serialNumbers, setSerialNumbers] = useState<string[]>([]);
  const [serialScanInput, setSerialScanInput] = useState<string>('');
  const [isBatchTracked, setIsBatchTracked] = useState<boolean>(false);
  const [isSerialTracked, setIsSerialTracked] = useState<boolean>(false);
  const [showAdvancedFields, setShowAdvancedFields] = useState<boolean>(false);

  const { batches, availableSerials, loadingHsn, resolveHsnTax } = useInvoiceItemModalStock({
    isOpen,
    variantId: selectedVariantId,
    isBatchEnabled: isBatchTracked,
    isSerialEnabled: isSerialTracked,
    batchCode,
    locationId,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialItem && (initialItem.variant_id || initialItem.product_id || initialItem.unit_price > 0)) {
      const vId = initialItem.variant_id || '';
      const matched = variants.find((v: any) => String(v.id) === String(vId));
      setSelectedVariantId(vId);
      setProductName(initialItem.product_name_snapshot || 'Product');
      setSku(initialItem.sku || '');
      setHsn(initialItem.hsn_code_snapshot || '');
      setQuantity(initialItem.quantity || 1);
      setUnitPrice(initialItem.unit_price || 0);
      setTaxPercent(initialItem.tax_percent || 0);
      setTaxAmount(initialItem.tax_amount || 0);
      setLineTotal(initialItem.line_total || 0);
      setProductId(initialItem.product_id || '');
      setBatchCode(initialItem.batch_code || initialItem.batch_number || '');
      setLocationId(initialItem.location_id || '');
      setSerialNumbers(Array.isArray(initialItem.serial_numbers) ? initialItem.serial_numbers : []);
      setIsBatchTracked(Boolean(matched?.is_batch_tracking_enabled || matched?.product?.is_batch_tracking_enabled || initialItem.batch_code || initialItem.batch_number));
      setIsSerialTracked(Boolean(matched?.is_serial_tracking_enabled || matched?.product?.is_serial_tracking_enabled || (initialItem.serial_numbers && initialItem.serial_numbers.length > 0)));
      setShowAdvancedFields(false);
    } else {
      setSelectedVariantId('');
      setProductName('');
      setSku('');
      setHsn('');
      setQuantity(1);
      setUnitPrice(0);
      setTaxPercent(0);
      setTaxAmount(0);
      setLineTotal(0);
      setProductId('');
      setBatchCode('');
      setLocationId('');
      setSerialNumbers([]);
      setIsBatchTracked(false);
      setIsSerialTracked(false);
      setShowAdvancedFields(true);
    }
    setSerialScanInput('');
    setTimeout(() => {
      qtyInputRef.current?.focus();
      qtyInputRef.current?.select();
    }, 60);
  }, [isOpen, initialItem, variants]);

  useEffect(() => {
    const qty = Number(quantity) || 0;
    const price = Number(unitPrice) || 0;
    const taxPct = Number(taxPercent) || 0;
    const base = qty * price;
    const computedTax = Number(((base * taxPct) / 100).toFixed(2));
    setTaxAmount(computedTax);
    setLineTotal(Number((base + computedTax).toFixed(2)));
  }, [quantity, unitPrice, taxPercent]);

  const fetchHsnTaxRate = async (hsnCode: string) => {
    const rate = await resolveHsnTax(hsnCode);
    if (rate > 0) setTaxPercent(rate);
  };

  const handleSelectVariant = (variantId: string, extraMeta?: any) => {
    setSelectedVariantId(variantId);
    const found = extraMeta || variants.find((v: any) => String(v.id) === String(variantId));
    if (!found) return;
    if (setVariants) {
      setVariants((prev) => (prev.some((x) => String(x.id) === String(found.id)) ? prev : [...prev, found]));
    }
    const hsnCode = found.hsn_code || found.hsn || found.hsnCode || found.product?.hsn_code || found.product?.hsn || '';
    const price = found.sale_price ?? found.salePrice ?? found.price ?? found.selling_price ?? found.mrp ?? found.subscription_rule?.base_renewal_price ?? 0;
    const numTaxRate = Number(found.tax_rate ?? found.tax_percent ?? found.taxRate ?? found.gst_rate ?? found.igst ?? found.product?.tax_rate ?? found.product?.gst_rate);
    setProductId(String(found.product_id || found.productId || found.product?.id || '1'));
    setProductName(found.product?.name || found.productName || found.product_name || found.name || 'Product');
    setSku(found.sku_code || found.sku || found.skuCode || '');
    setHsn(String(hsnCode));
    setUnitPrice(Number(price) || 0);
    setIsBatchTracked(Boolean(found.is_batch_tracking_enabled || found.product?.is_batch_tracking_enabled));
    setIsSerialTracked(Boolean(found.is_serial_tracking_enabled || found.product?.is_serial_tracking_enabled));
    setBatchCode('');
    setLocationId('');
    setSerialNumbers([]);
    if (!isNaN(numTaxRate) && numTaxRate > 0) setTaxPercent(numTaxRate);
    else if (hsnCode) void fetchHsnTaxRate(String(hsnCode));
    setTimeout(() => {
      qtyInputRef.current?.focus();
      qtyInputRef.current?.select();
    }, 100);
  };

  const handleSelectHsn = (hsnValue: string, extraMeta?: any) => {
    setHsn(hsnValue);
    const rate = extraMeta ? Number(extraMeta.igst || extraMeta.gst_rate || extraMeta.tax_percent || extraMeta.tax_rate || 0) : 0;
    if (rate > 0) setTaxPercent(rate);
    else if (hsnValue) void fetchHsnTaxRate(hsnValue);
  };

  const handleAddScannedSerial = () => {
    const clean = serialScanInput.trim();
    if (!clean || serialNumbers.includes(clean)) {
      setSerialScanInput('');
      return;
    }
    if (serialNumbers.length >= Number(quantity || 1)) {
      showToast(`Serial count cannot exceed quantity (${quantity})`, 'warning');
      return;
    }
    setSerialNumbers((prev) => [...prev, clean]);
    setSerialScanInput('');
  };

  const handleToggleAvailableSerial = (sn: string) => {
    setSerialNumbers((prev) => {
      if (prev.includes(sn)) return prev.filter((s) => s !== sn);
      if (prev.length >= Number(quantity || 1)) {
        showToast(`Serial count cannot exceed quantity (${quantity})`, 'warning');
        return prev;
      }
      return [...prev, sn];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId && !productName) {
      showToast('Please select a product or variant', 'warning');
      return;
    }
    if (isSerialTracked && serialNumbers.length !== Math.round(Number(quantity) || 0)) {
      showToast(`Select exactly ${Math.round(Number(quantity) || 0)} serial unit(s)`, 'warning');
      return;
    }
    onSave({
      product_id: productId || '1',
      variant_id: selectedVariantId,
      product_name_snapshot: productName,
      sku,
      hsn_code_snapshot: hsn,
      quantity: Number(quantity) || 1,
      unit_price: Number(unitPrice) || 0,
      tax_percent: Number(taxPercent) || 0,
      tax_amount: Number(taxAmount) || 0,
      line_total: Number(lineTotal) || 0,
      batch_code: batchCode || undefined,
      batch_number: batchCode || undefined,
      location_id: locationId || undefined,
      serial_numbers: serialNumbers.length > 0 ? serialNumbers : undefined,
    });
    onClose();
  };

  const lineVariantOptions = variants.map((v: any) => {
    const pName = v.product?.name || v.product_name || v.name || 'Product';
    const skuCode = v.sku_code || v.sku || '';
    const price = v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.mrp;
    const priceStr = price !== undefined && price !== null ? ` • ₹${Number(price).toFixed(2)}` : '';
    return { value: String(v.id), label: `${pName} - ${v.name || 'Default'}${skuCode ? ` (${skuCode})` : ''}${priceStr}`, meta: v };
  });

  const batchOptions = batches.map((b) => ({
    value: b.batch_code,
    label: `${b.batch_code} (${b.available_quantity ?? b.net_balance ?? 0} @ ${b.location_name || b.location_id || 'LOC'}${b.expiry_date ? `, Exp ${String(b.expiry_date).slice(0, 10)}` : ''})`,
    meta: b as unknown as Record<string, unknown>,
  }));

  const baseAmount = (Number(quantity) || 0) * (Number(unitPrice) || 0);

  return {
    isOpen,
    onClose,
    editIndex,
    qtyInputRef,
    selectedVariantId,
    productName,
    sku,
    hsn,
    quantity,
    setQuantity,
    unitPrice,
    setUnitPrice,
    taxPercent,
    setTaxPercent,
    taxAmount,
    lineTotal,
    batchCode,
    setBatchCode,
    setLocationId,
    serialNumbers,
    setSerialNumbers,
    serialScanInput,
    setSerialScanInput,
    isBatchTracked,
    isSerialTracked,
    showAdvancedFields,
    setShowAdvancedFields,
    availableSerials,
    loadingHsn,
    lineVariantOptions,
    batchOptions,
    baseAmount,
    handleSelectVariant,
    handleSelectHsn,
    handleAddScannedSerial,
    handleToggleAvailableSerial,
    handleSubmit,
  };
}
