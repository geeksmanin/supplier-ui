import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { resolveProductImageUrl } from './CustomerCatalogView.ProductCard';
import { VariantModalProps } from './CustomerCatalogView.VariantModal.types';
import { VariantModalDesktop } from './CustomerCatalogView.VariantModal.desktop';
import { VariantModalMobile } from './CustomerCatalogView.VariantModal.mobile';

export type { VariantModalProps } from './CustomerCatalogView.VariantModal.types';

export const VariantModal: React.FC<VariantModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({});

  if (!product) return null;

  const variants = product.variants && product.variants.length > 0
    ? product.variants
    : [
        {
          id: product.id,
          sku_code: product.sku || 'Standard',
          sale_price: product.selling_price || (product as any).price || 0,
          mrp: product.mrp || 0,
          stock_quantity: 100,
        },
      ];

  const handleQtyChange = (variantId: string | number, delta: number) => {
    const key = String(variantId);
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] || 1) + delta),
    }));
  };

  const handleAdd = (variant: any) => {
    const key = String(variant.id);
    const qty = quantities[key] || 1;
    onAddToCart(variant, qty);
    setAddedMap((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [key]: false }));
    }, 1500);
  };

  const rawImg =
    product.image_url ||
    (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
    (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]) ||
    variants[0]?.image_url ||
    variants[0]?.image_paths?.[0] ||
    variants[0]?.media_paths?.[0];

  const displayImg = resolveProductImageUrl(rawImg);

  const viewProps = {
    product,
    variants,
    displayImg,
    quantities,
    addedMap,
    onQtyChange: handleQtyChange,
    onAdd: handleAdd,
    onClose,
  };

  return isDesktop ? <VariantModalDesktop {...viewProps} /> : <VariantModalMobile {...viewProps} />;
};
