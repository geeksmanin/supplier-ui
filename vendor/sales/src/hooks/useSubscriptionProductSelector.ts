import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { fetchCatalogueProducts } from '@geeksman/catalogue';
import type { SubscriptionSelectorResult } from '../components/SubscriptionProductSelectorModal.types';

export interface UseSubscriptionProductSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (result: SubscriptionSelectorResult) => void;
  initialProductId?: string;
  initialVariantId?: string;
}

export const useSubscriptionProductSelector = ({
  isOpen,
  onClose,
  onSelect,
  initialProductId,
  initialVariantId,
}: UseSubscriptionProductSelectorProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId || '');
  const [selectedVariantId, setSelectedVariantId] = useState<string>(initialVariantId || '');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [durationMonths, setDurationMonths] = useState(12);
  const [unitPrice, setUnitPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [resources] = useState<SubscriptionSelectorResult['resources']>([]);

  const handleGenerateLicense = useCallback(() => {
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setLicenseNumber(`LIC-SUB-${randomHex}-${randomNum}`);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    if (!licenseNumber) {
      handleGenerateLicense();
    }

    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await fetchCatalogueProducts({ product_type: 'subscription', limit: 50 });
        const list = res.data?.data || res.data || [];
        setProducts(list);

        if (list.length > 0 && !selectedProductId) {
          const first = list[0];
          setSelectedProductId(String(first.id));
          const vars = first.variants || first.Variants || [];
          if (vars.length > 0) {
            setSelectedVariantId(String(vars[0].id));
            setUnitPrice(Number(vars[0].retail_price || vars[0].selling_price || first.retail_price || 0));
          } else {
            setSelectedVariantId(String(first.id));
            setUnitPrice(Number(first.retail_price || first.selling_price || 0));
          }
        }
      } catch {
        showToast('Failed to load subscription catalog', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [isOpen, handleGenerateLicense, selectedProductId, showToast, licenseNumber]);

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find(p => String(p.id) === String(prodId));
    if (prod) {
      const vars = prod.variants || prod.Variants || [];
      if (vars.length > 0) {
        const v = vars[0];
        setSelectedVariantId(String(v.id));
        setUnitPrice(Number(v.retail_price || v.selling_price || prod.retail_price || 0));
      } else {
        setSelectedVariantId(String(prod.id));
        setUnitPrice(Number(prod.retail_price || prod.selling_price || 0));
      }
    }
  };

  const handleVariantChange = (varId: string) => {
    setSelectedVariantId(varId);
    const prod = products.find(p => String(p.id) === String(selectedProductId));
    if (prod) {
      const vars = prod.variants || prod.Variants || [];
      const v = vars.find((x: any) => String(x.id) === String(varId));
      if (v) {
        setUnitPrice(Number(v.retail_price || v.selling_price || prod.retail_price || 0));
      }
    }
  };

  const selectedProduct = products.find(p => String(p.id) === String(selectedProductId));
  const availableVariants = selectedProduct?.variants || selectedProduct?.Variants || [];

  const handleConfirmSelection = () => {
    if (!selectedProductId || !selectedVariantId) {
      showToast('Please select a valid subscription product and edition', 'warning');
      return;
    }

    const prodName = selectedProduct?.name || 'Subscription Product';
    const varObj = availableVariants.find((v: any) => String(v.id) === String(selectedVariantId));
    const varName = varObj?.name || varObj?.label || prodName;
    const totalPrice = unitPrice * quantity * (durationMonths / 12);

    onSelect({
      productId: selectedProductId,
      variantId: selectedVariantId,
      productName: prodName,
      variantName: varName,
      licenseNumber: licenseNumber || `LIC-${Date.now()}`,
      durationMonths,
      unitPrice,
      quantity,
      totalPrice,
      resources,
    });

    onClose();
  };

  return {
    loading,
    products,
    selectedProduct,
    availableVariants,
    selectedProductId,
    selectedVariantId,
    licenseNumber,
    setLicenseNumber,
    durationMonths,
    setDurationMonths,
    unitPrice,
    setUnitPrice,
    quantity,
    setQuantity,
    handleGenerateLicense,
    handleProductChange,
    handleVariantChange,
    handleConfirmSelection,
  };
};
