import { useState, useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { useLiveInventory } from './useLiveInventory';
import { useItemLocations } from './useItemLocations';
import type { AgentProductItem } from './useInventoryAgent';

export function useProductDetailsDrawer({
  isOpen,
  onClose,
  product,
  isMobile,
}: {
  isOpen: boolean;
  onClose: () => void;
  product: AgentProductItem | null;
  isMobile: boolean;
}) {
  const [copiedSku, setCopiedSku] = useState(false);
  const [imgError, setImgError] = useState(false);

  const { stock: liveStock, isLive } = useLiveInventory({
    variantId: product?.variant_id,
  });
  const { locations: itemLocations } = useItemLocations(
    product?.variant_id ? String(product.variant_id) : undefined,
    product?.sku_code
  );

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:product-details', isOpen);
  useShortcutAction('modal.product_details.close', () => onCloseRef.current(), {
    scope: 'modal:product-details',
    defaultShortcut: 'escape',
    label: 'Close Product Details',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen || !isMobile) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'product-details-fullscreen' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'product-details-fullscreen') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen, isMobile]);

  useEffect(() => {
    setImgError(false);
  }, [product?.image_path]);

  const handleCopySku = () => {
    if (!product?.sku_code) return;
    navigator.clipboard?.writeText(product.sku_code);
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 1800);
  };

  return {
    copiedSku,
    imgError,
    setImgError,
    liveStock,
    isLive,
    itemLocations,
    handleCopySku,
  };
}
