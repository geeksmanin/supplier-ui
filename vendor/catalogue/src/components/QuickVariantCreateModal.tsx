import React, { useState, useMemo } from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickVariantCreate } from '../hooks/useQuickVariantCreate';
import { QuickVariantCreateModalProps } from './QuickVariantCreateModal.types';
import { QuickVariantCreateModalDesktop } from './QuickVariantCreateModal.desktop';
import { QuickVariantCreateModalMobile } from './QuickVariantCreateModal.mobile';

export type { QuickVariantCreateModalProps };

export const QuickVariantCreateModal: React.FC<QuickVariantCreateModalProps> = ({
  isOpen,
  product,
  onClose,
  onSuccess,
}) => {
  const isMobile = useIsMobile();
  const { attributesList, loadingAttributes, submitting, createVariant } = useQuickVariantCreate(isOpen);

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [skuCode, setSkuCode] = useState('');
  const [mrp, setMrp] = useState('');
  const [salePrice, setSalePrice] = useState('');

  const productName = product?.name || product?.product_name || 'Selected Product';
  const productId = String(product?.id || product?.product_id || '');

  const suggestedName = useMemo(() => {
    const pickedLabels: string[] = [];
    for (const attr of attributesList) {
      const valId = selectedAttrs[String(attr.id)];
      if (valId && Array.isArray(attr.values)) {
        const found = attr.values.find((v) => String(v.id) === valId);
        if (found?.value) pickedLabels.push(found.value);
      }
    }
    return pickedLabels.length > 0 ? `${productName} - ${pickedLabels.join(' / ')}` : '';
  }, [attributesList, selectedAttrs, productName]);

  const effectiveName = nameTouched ? name : (suggestedName || name);

  if (!isOpen || !product) return null;

  const handleAttrChange = (attrId: string, valId: string) => {
    setSelectedAttrs((prev) => {
      const next = { ...prev };
      if (!valId) delete next[attrId];
      else next[attrId] = valId;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = effectiveName.trim();
    if (!finalName || !productId) return;

    const created = await createVariant({
      product_id: productId,
      name: finalName,
      sku_code: skuCode.trim() || undefined,
      mrp: mrp ? Number(mrp) : 0,
      sale_price: salePrice ? Number(salePrice) : 0,
      attributes: selectedAttrs,
      status: 'Active',
    });

    if (created) {
      onSuccess(created);
      onClose();
    }
  };

  const viewProps = {
    isOpen,
    productName,
    attributesList,
    loadingAttributes,
    submitting,
    selectedAttrs,
    effectiveName,
    skuCode,
    mrp,
    salePrice,
    onAttrChange: handleAttrChange,
    onNameChange: (val: string) => { setNameTouched(true); setName(val); },
    onSkuChange: setSkuCode,
    onMrpChange: setMrp,
    onSalePriceChange: setSalePrice,
    onSubmit: handleSubmit,
    onClose,
  };

  return isMobile ? <QuickVariantCreateModalMobile {...viewProps} /> : <QuickVariantCreateModalDesktop {...viewProps} />;
};
