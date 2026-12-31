import React, { useState, useEffect } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { resolveProductImageUrl } from './CustomerCatalogView.ProductCard';
import { ProductDetailBottomSheetProps } from './ProductDetailBottomSheet.types';
import { ProductDetailBottomSheetDesktop } from './ProductDetailBottomSheet.desktop';
import { ProductDetailBottomSheetMobile } from './ProductDetailBottomSheet.mobile';

export type { ProductDetailBottomSheetProps } from './ProductDetailBottomSheet.types';

export const ProductDetailBottomSheet: React.FC<ProductDetailBottomSheetProps> = ({ product, onClose, onAddToCart }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const variants = product
    ? product.variants?.length
      ? product.variants
      : [{ id: product.id, sku_code: product.sku || 'Standard', sale_price: product.selling_price || (product as any).price || 0, mrp: product.mrp || 0, stock_quantity: (product as any).stock_quantity ?? (product as any).available_stock, is_active: product.is_active !== false }]
    : [];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(() => (variants[0]?.id ? String(variants[0].id) : ''));
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (variants[0]?.id) setSelectedVariantId(String(variants[0].id));
    setQuantity(1);
    setIsAdded(false);
  }, [product?.id]);

  if (!product) return null;

  const selectedVariant = variants.find((v: any) => String(v.id) === selectedVariantId) || variants[0];
  const rawImg = selectedVariant?.image_url || selectedVariant?.image_paths?.[0] || selectedVariant?.media_paths?.[0] || product.image_url || (product as any).image_paths?.[0] || (product as any).media_paths?.[0];
  const activePrice = Number(selectedVariant?.sale_price || selectedVariant?.price || product.selling_price || (product as any).price || 0);
  const activeMrp = Number(selectedVariant?.mrp || product.mrp || 0);
  const rawStock = selectedVariant?.stock_quantity ?? selectedVariant?.available_stock ?? (product as any).stock_quantity ?? (product as any).available_stock;
  const inStock = rawStock !== undefined && rawStock !== null ? Number(rawStock) > 0 : (selectedVariant?.is_active ?? product.is_active) !== false;

  const handleAddClick = () => {
    onAddToCart(product, quantity, selectedVariant);
    setIsAdded(true);
    setTimeout(() => { setIsAdded(false); onClose(); }, 900);
  };

  const viewProps = {
    product, variants, selectedVariantId, onSelectVariant: setSelectedVariantId, displayImg: resolveProductImageUrl(rawImg),
    activePrice, activeMrp, inStock, quantity, onSetQuantity: setQuantity,
    onQtyDelta: (delta: number) => setQuantity((prev) => Math.max(1, prev + delta)),
    isAdded, totalPrice: activePrice * quantity, onAddClick: handleAddClick, onClose,
  };

  return isDesktop ? <ProductDetailBottomSheetDesktop {...viewProps} /> : <ProductDetailBottomSheetMobile {...viewProps} />;
};
