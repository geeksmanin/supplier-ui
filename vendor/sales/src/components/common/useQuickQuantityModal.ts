import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import { resolveHSNTaxRate } from '@geeksman/catalogue';
import { DocumentLineItem, QuickQuantityModalProps, QuickQuantityModalViewProps } from './QuickQuantityModal.types';

export function useQuickQuantityModal({
  isOpen,
  onClose,
  onSave,
  initialItem,
  variants = [],
  setVariants,
  editIndex,
  title,
}: QuickQuantityModalProps): QuickQuantityModalViewProps {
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
  const [loadingHsn, setLoadingHsn] = useState<boolean>(false);
  const [showAdvancedFields, setShowAdvancedFields] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      if (initialItem && (initialItem.variant_id || initialItem.product_id || initialItem.unit_price > 0)) {
        setSelectedVariantId(initialItem.variant_id || '');
        setProductName(initialItem.product_name_snapshot || 'Product');
        setSku(initialItem.sku || '');
        setHsn(initialItem.hsn_code_snapshot || '');
        setQuantity(initialItem.quantity || 1);
        setUnitPrice(initialItem.unit_price || 0);
        setTaxPercent(initialItem.tax_percent || 0);
        setTaxAmount(initialItem.tax_amount || 0);
        setLineTotal(initialItem.line_total || 0);
        setProductId(initialItem.product_id || '');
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
        setShowAdvancedFields(true);
      }

      setTimeout(() => {
        if (qtyInputRef.current) {
          qtyInputRef.current.focus();
          qtyInputRef.current.select();
        }
      }, 60);
    }
  }, [isOpen, initialItem]);

  useEffect(() => {
    const qty = Number(quantity) || 0;
    const price = Number(unitPrice) || 0;
    const taxPct = Number(taxPercent) || 0;
    const base = qty * price;
    const computedTax = Number(((base * taxPct) / 100).toFixed(2));
    setTaxAmount(computedTax);
    setLineTotal(Number((base + computedTax).toFixed(2)));
  }, [quantity, unitPrice, taxPercent]);

  const fetchHsnTaxRate = (hsnCode: string) => {
    if (!hsnCode) return;
    setLoadingHsn(true);
    resolveHSNTaxRate(hsnCode)
      .then((rate) => {
        if (rate > 0) {
          setTaxPercent(rate);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHsn(false));
  };

  const handleSelectVariant = (variantId: string, extraMeta?: any) => {
    setSelectedVariantId(variantId);
    const found = extraMeta || variants.find((v: any) => String(v.id) === String(variantId));
    if (found) {
      if (setVariants) {
        setVariants((prev) => {
          if (!prev.some((x) => String(x.id) === String(found.id))) {
            return [...prev, found];
          }
          return prev;
        });
      }
      const pId = String(found.product_id || found.productId || found.product?.id || '1');
      const pName = found.product?.name || found.productName || found.product_name || found.name || 'Product';
      const skuCode = found.sku_code || found.sku || found.skuCode || '';
      const hsnCode = found.hsn_code || found.hsn || found.hsnCode || found.product?.hsn_code || found.product?.hsn || '';
      const price = found.sale_price ?? found.salePrice ?? found.price ?? found.selling_price ?? found.mrp ?? found.subscription_rule?.base_renewal_price ?? 0;
      const rawTaxRate = found.tax_rate ?? found.tax_percent ?? found.taxRate ?? found.gst_rate ?? found.igst ?? found.product?.tax_rate ?? found.product?.gst_rate;
      const numTaxRate = Number(rawTaxRate);

      setProductId(pId);
      setProductName(pName);
      setSku(skuCode);
      setHsn(String(hsnCode));
      setUnitPrice(Number(price) || 0);

      if (!isNaN(numTaxRate) && numTaxRate > 0) {
        setTaxPercent(numTaxRate);
      } else if (hsnCode) {
        fetchHsnTaxRate(String(hsnCode));
      }

      setTimeout(() => {
        if (qtyInputRef.current) {
          qtyInputRef.current.focus();
          qtyInputRef.current.select();
        }
      }, 100);
    }
  };

  const handleSelectHsn = (hsnValue: string, extraMeta?: any) => {
    setHsn(hsnValue);
    const rate = extraMeta ? (Number(extraMeta.igst) || Number(extraMeta.gst_rate) || Number(extraMeta.tax_percent) || Number(extraMeta.tax_rate) || 0) : 0;
    if (rate > 0) {
      setTaxPercent(rate);
    } else if (hsnValue) {
      fetchHsnTaxRate(hsnValue);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId && !productName) {
      showToast('Please select a product or variant', 'warning');
      return;
    }

    const item: DocumentLineItem = {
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
    };

    onSave(item);
    onClose();
  };

  return {
    isOpen,
    onClose,
    variants,
    setVariants,
    editIndex,
    title,
    qtyInputRef,
    selectedVariantId,
    productName,
    setProductName,
    sku,
    setSku,
    hsn,
    quantity,
    setQuantity,
    unitPrice,
    setUnitPrice,
    taxPercent,
    setTaxPercent,
    taxAmount,
    lineTotal,
    loadingHsn,
    showAdvancedFields,
    setShowAdvancedFields,
    onSelectVariant: handleSelectVariant,
    onSelectHsn: handleSelectHsn,
    onSubmit: handleSubmit,
  };
}
