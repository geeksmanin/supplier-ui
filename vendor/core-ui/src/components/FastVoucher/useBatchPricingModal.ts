import { useState, useEffect } from 'react';
import {
  computeBiDirectionalPricing,
  PricingFieldSource,
  BatchPricingSummary,
} from './pricingMath';
import { BatchPricingModalProps } from './BatchPricingModal.types';

export function useBatchPricingModal({
  isOpen,
  onClose,
  variantId,
  initialBatchCode = 'DEFAULT',
  initialMrp = 0,
  initialSalePrice = 0,
  initialSaleDiscount = 0,
  initialBarcode = '',
  allowSalePriceAboveMRP = false,
  persistToBackend = false,
  onFetchVariantPricing,
  onCheckDuplicateBarcode,
  onSaveVariantBatchPricing,
  onApply,
}: BatchPricingModalProps) {
  const [batchCode, setBatchCode] = useState<string>(initialBatchCode || 'DEFAULT');
  const [mrp, setMrp] = useState<number>(initialMrp || 0);
  const [salePrice, setSalePrice] = useState<number>(initialSalePrice || 0);
  const [saleDiscount, setSaleDiscount] = useState<number>(initialSaleDiscount || 0);
  const [barcode, setBarcode] = useState<string>(initialBarcode || '');
  const [lastEdited, setLastEdited] = useState<PricingFieldSource>('sale_price');
  const [pricingError, setPricingError] = useState<string>('');
  const [barcodeError, setBarcodeError] = useState<string>('');
  const [batches, setBatches] = useState<BatchPricingSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen || !variantId || !onFetchVariantPricing) return;
    onFetchVariantPricing(variantId).then((res) => {
      if (res?.batches) setBatches(res.batches);
    });
  }, [isOpen, variantId, onFetchVariantPricing]);

  const handleSelectBatch = (b: BatchPricingSummary) => {
    setBatchCode(b.batch_code);
    setMrp(b.mrp);
    setSalePrice(b.sale_price);
    setSaleDiscount(b.sale_discount);
    setPricingError('');
  };

  const handleUpdatePricing = (nextMrp: number, nextSp: number, nextDisc: number, changed: 'mrp' | 'sale_price' | 'sale_discount') => {
    const nextLast: PricingFieldSource = changed === 'sale_price' || changed === 'sale_discount' ? changed : lastEdited;
    if (changed === 'sale_price' || changed === 'sale_discount') setLastEdited(changed);
    const res = computeBiDirectionalPricing(nextMrp, nextSp, nextDisc, nextLast, changed, allowSalePriceAboveMRP);
    setMrp(res.mrp);
    setSalePrice(res.salePrice);
    setSaleDiscount(res.saleDiscount);
    setPricingError(res.error);
  };

  const handleValidateBarcode = async (val: string): Promise<boolean> => {
    const trimmed = val.trim();
    if (!trimmed || !onCheckDuplicateBarcode) {
      setBarcodeError('');
      return true;
    }
    const chk = await onCheckDuplicateBarcode(trimmed, variantId);
    if (chk.exists) {
      setBarcodeError(`Barcode "${trimmed}" is already assigned to another product/variant.`);
      return false;
    }
    setBarcodeError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pricingError || barcodeError) return;
    if (!(await handleValidateBarcode(barcode))) return;

    const finalBatch = batchCode.trim() || 'DEFAULT';
    if (persistToBackend && variantId && onSaveVariantBatchPricing) {
      setLoading(true);
      try {
        await onSaveVariantBatchPricing(variantId, {
          batch_code: finalBatch,
          mrp,
          sale_price: salePrice,
          sale_discount: saleDiscount,
          last_edited_field: lastEdited,
          allow_sale_price_above_mrp: allowSalePriceAboveMRP,
          barcode: barcode.trim(),
        });
      } catch (err: any) {
        setPricingError(err?.response?.data?.message || err?.message || 'Failed to save batch pricing.');
        setLoading(false);
        return;
      }
      setLoading(false);
    }

    onApply({ batchCode: finalBatch, mrp, salePrice, saleDiscount, barcode: barcode.trim(), lastEditedField: lastEdited });
    onClose();
  };

  return {
    batchCode,
    setBatchCode,
    mrp,
    salePrice,
    saleDiscount,
    barcode,
    setBarcode,
    pricingError,
    barcodeError,
    setBarcodeError,
    batches,
    loading,
    onSelectBatch: handleSelectBatch,
    onUpdatePricing: handleUpdatePricing,
    onValidateBarcode: handleValidateBarcode,
    onSubmit: handleSubmit,
  };
}

