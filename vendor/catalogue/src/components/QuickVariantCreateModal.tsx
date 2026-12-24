import React, { useState, useMemo } from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickVariantCreate } from '../hooks/useQuickVariantCreate';
import { QuickVariantCreateModalProps } from './QuickVariantCreateModal.types';
import { QuickVariantCreateModalDesktop } from './QuickVariantCreateModal.desktop';
import { QuickVariantCreateModalMobile } from './QuickVariantCreateModal.mobile';

export type { QuickVariantCreateModalProps };

export const QuickVariantCreateModal: React.FC<QuickVariantCreateModalProps> = ({ isOpen, product, onClose, onSuccess }) => {
  const isMobile = useIsMobile();
  const { attributesList, loadingAttributes, submitting, createVariant } = useQuickVariantCreate(isOpen);
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [skuCode, setSkuCode] = useState('');
  const [barcode, setBarcode] = useState('');
  const [mrp, setMrp] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');

  const productName = product?.name || product?.product_name || 'Selected Product';
  const productId = String(product?.id || product?.product_id || '');
  const suggestedName = useMemo(() => {
    const picked: string[] = [];
    for (const attr of attributesList) {
      const valId = selectedAttrs[String(attr.id)];
      const found = valId && Array.isArray(attr.values) ? attr.values.find((v) => String(v.id) === valId) : null;
      if (found?.value) picked.push(found.value);
    }
    return picked.length > 0 ? `${productName} - ${picked.join(' / ')}` : '';
  }, [attributesList, selectedAttrs, productName]);
  const effectiveName = nameTouched ? name : (suggestedName || name);

  if (!isOpen || !product) return null;

  const handleAttrChange = (attrId: string, valId: string) => {
    setSelectedAttrs((prev) => {
      const next = { ...prev };
      if (!valId) delete next[attrId]; else next[attrId] = valId;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = effectiveName.trim();
    if (!finalName || !productId) return;
    const created = await createVariant({
      product_id: productId, name: finalName, sku_code: skuCode.trim() || undefined,
      barcode: barcode.trim() || undefined, mrp: mrp ? Number(mrp) : 0,
      sale_price: salePrice ? Number(salePrice) : 0, purchase_price: purchasePrice ? Number(purchasePrice) : 0,
      attributes: selectedAttrs, status: 'Active',
    } as any);
    if (created) { onSuccess(created); onClose(); }
  };

  const viewProps = {
    isOpen, productName, attributesList, loadingAttributes, submitting, selectedAttrs,
    effectiveName, skuCode, barcode, mrp, salePrice, purchasePrice,
    onAttrChange: handleAttrChange, onNameChange: (val: string) => { setNameTouched(true); setName(val); },
    onSkuChange: setSkuCode, onBarcodeChange: setBarcode, onMrpChange: setMrp,
    onSalePriceChange: setSalePrice, onPurchasePriceChange: setPurchasePrice, onSubmit: handleSubmit, onClose,
  };
  return isMobile ? <QuickVariantCreateModalMobile {...viewProps} /> : <QuickVariantCreateModalDesktop {...viewProps} />;
};
