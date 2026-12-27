import React, { useState, useEffect } from 'react';
import { ProductCardDesktop } from './CustomerCatalogView.ProductCard.desktop';
import { ProductCardMobile } from './CustomerCatalogView.ProductCard.mobile';
import {
  ProductCardProps,
  ProductCardViewProps,
  resolveProductImageUrl,
} from './CustomerCatalogView.ProductCard.types';

export { resolveProductImageUrl };
export type { ProductCardProps };

export const ProductCard: React.FC<ProductCardProps> = (props) => {
  const { product } = props;
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const variants = product.variants || [];
  const hasVariants = variants.length > 1;
  const [selectedVariantId, setSelectedVariantId] = useState<string>(() => {
    return variants[0]?.id ? String(variants[0].id) : '';
  });

  const selectedVariant = variants.find((v: any) => String(v.id) === selectedVariantId) || variants[0];

  const rawImg =
    selectedVariant?.image_url ||
    selectedVariant?.image_paths?.[0] ||
    selectedVariant?.media_paths?.[0] ||
    product.image_url ||
    (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
    (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]);

  const displayImg = resolveProductImageUrl(rawImg);

  const activePrice = Number(
    selectedVariant?.sale_price ||
    selectedVariant?.price ||
    product.selling_price ||
    (product as any).price ||
    0
  );

  const activeMrp = Number(
    selectedVariant?.mrp ||
    product.mrp ||
    0
  );

  const rawStock = selectedVariant?.stock_quantity ?? selectedVariant?.available_stock ?? (product as any).stock_quantity ?? (product as any).available_stock;
  const inStock = rawStock !== undefined && rawStock !== null
    ? Number(rawStock) > 0
    : (selectedVariant?.is_active ?? product.is_active) !== false;

  const viewProps: ProductCardViewProps = {
    ...props,
    variants,
    hasVariants,
    selectedVariantId,
    onSelectVariantId: setSelectedVariantId,
    selectedVariant,
    displayImg,
    activePrice,
    activeMrp,
    inStock,
  };

  if (isMobile) {
    return <ProductCardMobile {...viewProps} />;
  }

  return <ProductCardDesktop {...viewProps} />;
};
