import React, { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchPricingSettingsData } from './usePricingSettings';
import type { PricelistRule, VariantSelectOption } from '../components/PricelistList.types';

export interface UseRuleCreateDrawerOptions {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  revisionId: number;
  editingRule?: PricelistRule;
}

export function useRuleCreateDrawer({
  isOpen,
  onClose,
  onSuccess,
  revisionId,
  editingRule,
}: UseRuleCreateDrawerOptions) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [variantId, setVariantId] = useState('');
  const [priceLevel, setPriceLevel] = useState('PriceA');
  const [priceType, setPriceType] = useState('FIXED');
  const [unitPrice, setUnitPrice] = useState(0);
  const [markupPercent, setMarkupPercent] = useState(0);
  const [minQty, setMinQty] = useState(0);
  const [maxQty, setMaxQty] = useState(0);
  const [sequence, setSequence] = useState(0);

  const [variantsList, setVariantsList] = useState<VariantSelectOption[]>([]);
  const [priceLevelsList, setPriceLevelsList] = useState<string[]>(['PriceA', 'PriceB', 'PriceC']);

  const loadVariants = useCallback(async () => {
    try {
      const res = await fetchCatalogueVariants({ limit: 100 });
      const items = res?.data || (Array.isArray(res) ? res : []);
      if (Array.isArray(items)) {
        setVariantsList(
          items.map((v: any) => ({
            value: String(v.id),
            label: `${v.name} (${v.sku_code || 'No SKU'})`,
          }))
        );
      }
    } catch {
      // Non-blocking fallback
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const data = await fetchPricingSettingsData();
      if (data?.price_levels?.String) {
        const levels = data.price_levels.String.split(',').map((s) => s.trim()).filter(Boolean);
        if (levels.length > 0) {
          setPriceLevelsList(levels);
        }
      }
    } catch {
      // Keep default price levels
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    loadVariants();
    loadSettings();

    if (editingRule) {
      setVariantId(String(editingRule.product_variant_id?.Int64 || ''));
      setPriceLevel(editingRule.price_level?.String || 'PriceA');
      setPriceType(editingRule.price_type || 'FIXED');
      setUnitPrice(editingRule.unit_price?.Float64 || 0);
      setMarkupPercent(editingRule.markup_percent?.Float64 || 0);
      setMinQty(editingRule.min_quantity?.Float64 || 0);
      setMaxQty(editingRule.max_quantity?.Float64 || 0);
      setSequence(editingRule.sequence || 0);
    } else {
      setVariantId('');
      setPriceLevel('PriceA');
      setPriceType('FIXED');
      setUnitPrice(0);
      setMarkupPercent(0);
      setMinQty(0);
      setMaxQty(0);
      setSequence(0);
    }
  }, [isOpen, editingRule, loadVariants, loadSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantId) {
      showToast({
        title: 'Validation Error',
        message: 'Please select a Variant',
        variant: 'warning',
      });
      return;
    }

    const payload = {
      pricelist_revision_id: revisionId,
      product_variant_id: { Int64: Number(variantId), Valid: true },
      price_level: { String: priceLevel, Valid: true },
      price_type: priceType,
      unit_price: { Float64: unitPrice, Valid: true },
      markup_percent: { Float64: markupPercent, Valid: true },
      min_quantity: minQty > 0 ? { Float64: minQty, Valid: true } : null,
      max_quantity: maxQty > 0 ? { Float64: maxQty, Valid: true } : null,
      sequence: Number(sequence) || 0,
    };

    setLoading(true);
    try {
      if (editingRule) {
        await apiClient.put(`/pricing/pricelists/rules/${editingRule.id}`, payload);
        showToast('Pricing rule updated successfully', 'success');
      } else {
        await apiClient.post('/pricing/pricelists/rules', payload);
        showToast('Pricing rule created successfully', 'success');
      }
      onSuccess();
      onClose();
    } catch {
      showToast('Failed to save pricing rule', 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    variantId,
    setVariantId,
    priceLevel,
    setPriceLevel,
    priceType,
    setPriceType,
    unitPrice,
    setUnitPrice,
    markupPercent,
    setMarkupPercent,
    minQty,
    setMinQty,
    maxQty,
    setMaxQty,
    sequence,
    setSequence,
    variantsList,
    priceLevelsList,
    handleSubmit,
  };
}
