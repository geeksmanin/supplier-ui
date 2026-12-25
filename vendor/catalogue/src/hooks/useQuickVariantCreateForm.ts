import { useState, useEffect, useMemo } from 'react';
import { useQuickVariantCreate } from './useQuickVariantCreate';

export interface UseQuickVariantCreateFormArgs {
  isOpen: boolean;
  product: any;
  existingVariants?: any[];
  onClose: () => void;
  onSuccess: (createdVariant: any) => void;
}

export const useQuickVariantCreateForm = ({
  isOpen,
  product,
  existingVariants,
  onClose,
  onSuccess,
}: UseQuickVariantCreateFormArgs) => {
  const { attributesList, loadingAttributes, submitting, createVariant } = useQuickVariantCreate(isOpen);

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [skuCode, setSkuCode] = useState('');
  const [skuTouched, setSkuTouched] = useState(false);
  const [mrp, setMrp] = useState('');
  const [purchaseRate, setPurchaseRate] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [barcode, setBarcode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const productName = product?.name || product?.product_name || 'Selected Product';
  const productId = String(product?.id || product?.product_id || '');
  const baseSku = String(product?.sku_code || product?.sku || '').trim();

  const orderedAttributesList = useMemo(() => {
    const productAttrNames = new Set<string>();
    const variantsSource = existingVariants || (Array.isArray(product?.variants) ? product.variants : []);
    variantsSource.forEach((v: any) => {
      const attrs = Array.isArray(v?.attributes) ? v.attributes : [];
      attrs.forEach((a: any) => {
        const attrName = String(a?.attribute_name || a?.name || a?.attribute?.name || '').trim().toLowerCase();
        if (attrName) productAttrNames.add(attrName);
      });
    });
    if (productAttrNames.size === 0) return attributesList;
    return [...attributesList].sort((a, b) => {
      const aMatch = productAttrNames.has(a.name.trim().toLowerCase()) ? 0 : 1;
      const bMatch = productAttrNames.has(b.name.trim().toLowerCase()) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [attributesList, existingVariants, product]);

  const { suggestedName, suggestedSku } = useMemo(() => {
    const pickedLabels: string[] = [];
    const skuParts: string[] = [];
    for (const attr of orderedAttributesList) {
      const valId = selectedAttrs[String(attr.id)];
      if (valId && Array.isArray(attr.values)) {
        const found = attr.values.find((v) => String(v.id) === valId);
        if (found?.value) {
          pickedLabels.push(found.value);
          const token = (found.code || found.value).toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 6);
          if (token) skuParts.push(token);
        }
      }
    }
    const nextName = pickedLabels.length > 0 ? `${productName} - ${pickedLabels.join(' / ')}` : '';
    const nextSku = skuParts.length > 0 ? (baseSku ? `${baseSku}-${skuParts.join('-')}` : skuParts.join('-')) : '';
    return { suggestedName: nextName, suggestedSku: nextSku };
  }, [orderedAttributesList, selectedAttrs, productName, baseSku]);

  const effectiveName = nameTouched ? name : (suggestedName || name);
  const effectiveSku = skuTouched ? skuCode : (suggestedSku || skuCode);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  const handleAttrChange = (attrId: string, valId: string) => {
    setErrorMsg('');
    setSelectedAttrs((prev) => {
      const next = { ...prev };
      if (!valId) delete next[attrId];
      else next[attrId] = valId;
      return next;
    });
  };

  const checkDuplicateVariant = (trimmedSku: string): string | null => {
    const variantsToCheck = existingVariants || (Array.isArray(product?.variants) ? product.variants : []);
    if (trimmedSku) {
      const skuDup = variantsToCheck.find(
        (v: any) => String(v?.sku_code || v?.sku || '').trim().toLowerCase() === trimmedSku.toLowerCase()
      );
      if (skuDup) {
        return `A variant with SKU "${trimmedSku}" already exists on this product.`;
      }
    }
    const selectedEntries = Object.entries(selectedAttrs);
    if (selectedEntries.length > 0) {
      const attrDup = variantsToCheck.find((v: any) => {
        const rawAttrs = Array.isArray(v?.rawVariant?.attributes)
          ? v.rawVariant.attributes
          : Array.isArray(v?.attributes)
            ? v.attributes
            : [];
        if (rawAttrs.length !== selectedEntries.length) return false;
        return selectedEntries.every(([attrId, valId]) =>
          rawAttrs.some(
            (a: any) =>
              String(a?.attribute_id || '') === attrId &&
              String(a?.attribute_value_id || '') === valId
          )
        );
      });
      if (attrDup) {
        return 'A variant with this exact attribute combination already exists.';
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = effectiveName.trim();
    if (!finalName || !productId) return;

    const trimmedSku = effectiveSku.trim();
    const dupError = checkDuplicateVariant(trimmedSku);
    if (dupError) {
      setErrorMsg(dupError);
      return;
    }

    setErrorMsg('');
    const trimmedBarcode = barcode.trim();
    const parsedPurchaseRate = purchaseRate ? Number(purchaseRate) : undefined;

    const payload = {
      product_id: productId,
      name: finalName,
      sku_code: trimmedSku || undefined,
      barcodes: trimmedBarcode ? [trimmedBarcode] : undefined,
      mrp: mrp ? Number(mrp) : 0,
      sale_price: salePrice ? Number(salePrice) : 0,
      attributes: selectedAttrs,
      status: 'Active',
    };

    const created = await createVariant(payload as any);

    if (created) {
      const resolvedAttributes = Object.entries(selectedAttrs).map(([attrId, valId]) => {
        const attr = orderedAttributesList.find((a) => String(a.id) === attrId);
        const val = attr?.values?.find((v) => String(v.id) === valId);
        return {
          attribute_id: attrId,
          attribute_name: attr?.name || 'Attr',
          attribute_value_id: valId,
          value: val?.value || '',
        };
      });
      onSuccess({
        ...payload,
        ...created,
        attributes: resolvedAttributes.length > 0 ? resolvedAttributes : created.attributes,
        purchase_rate: parsedPurchaseRate,
        unit_cost: parsedPurchaseRate,
      });
      onClose();
    }
  };

  return {
    isOpen,
    productName,
    attributesList: orderedAttributesList,
    loadingAttributes,
    submitting,
    selectedAttrs,
    effectiveName,
    skuCode: effectiveSku,
    mrp,
    purchaseRate,
    salePrice,
    barcode,
    errorMsg,
    onAttrChange: handleAttrChange,
    onNameChange: (val: string) => { setErrorMsg(''); setNameTouched(true); setName(val); },
    onSkuChange: (val: string) => { setErrorMsg(''); setSkuTouched(true); setSkuCode(val); },
    onMrpChange: setMrp,
    onPurchaseRateChange: setPurchaseRate,
    onSalePriceChange: setSalePrice,
    onBarcodeChange: (val: string) => { setErrorMsg(''); setBarcode(val); },
    onSubmit: handleSubmit,
    onClose,
  };
};
