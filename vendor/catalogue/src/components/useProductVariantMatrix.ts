import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { VoucherLineItem, resolveCatalogPackagings } from '@geeksman/core-ui';
import {
  ProductVariantMatrixModalProps,
  VariantRowState,
  AttributeOptionItem,
  parseVariantAttributes,
} from './ProductVariantMatrixModal.types';

export function useProductVariantMatrix({
  isOpen,
  onClose,
  product,
  onAddVariants,
}: ProductVariantMatrixModalProps) {
  const rawVariants: any[] = useMemo(() => {
    return Array.isArray(product?.variants) ? product.variants : [];
  }, [product]);

  const productId = String(product?.id || product?.product_id || '');
  const prevProductIdRef = useRef<string>(productId);
  const prevIsOpenRef = useRef<boolean>(isOpen);

  // Transform raw variants into matrix row states
  const [rows, setRows] = useState<VariantRowState[]>(() => {
    return rawVariants.map((v: any, idx: number) => {
      const attrsList = parseVariantAttributes(v);
      const price = Number(
        v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.unit_cost ?? v.mrp ?? product?.sale_price ?? product?.price ?? 0
      );

      return {
        id: String(v.id || v.variant_id || v.ID || v.sku_code || v.sku || idx),
        name: v.name || (product?.name ? `${product.name} - ${v.sku_code || 'Variant'}` : v.sku_code || 'Variant'),
        sku_code: v.sku_code || v.sku || '',
        attributes: attrsList,
        mrp: Number(v.mrp || price),
        unit_price: price,
        sale_price: price,
        quantity: 0,
        selected: false,
        packagings: resolveCatalogPackagings(v, product).packagings,
        rawVariant: v,
      };
    });
  });

  // Re-sync rows if product changes or detailed variants arrive,
  // while PRESERVING user-entered quantities, rates, and selections for the same product!
  useEffect(() => {
    const isNewProduct = prevProductIdRef.current !== productId;
    const isFreshOpen = !prevIsOpenRef.current && isOpen;
    prevProductIdRef.current = productId;
    prevIsOpenRef.current = isOpen;

    if (!isOpen) return;

    setRows((prevRows) => {
      const prevMap = new Map<string, VariantRowState>();
      // Only preserve user-entered state if it's NOT a brand new product and NOT a fresh open
      if (!isNewProduct && !isFreshOpen) {
        prevRows.forEach((r) => prevMap.set(r.id, r));
      }

      return rawVariants.map((v: any, idx: number) => {
        const vId = String(v.id || v.variant_id || v.ID || v.sku_code || v.sku || idx);
        const prev = prevMap.get(vId);
        const attrsList = parseVariantAttributes(v);
        const price = Number(
          v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.unit_cost ?? v.mrp ?? product?.sale_price ?? product?.price ?? 0
        );

        return {
          id: vId,
          name: v.name || (product?.name ? `${product.name} - ${v.sku_code || 'Variant'}` : v.sku_code || 'Variant'),
          sku_code: v.sku_code || v.sku || '',
          attributes: attrsList.length > 0 ? attrsList : (prev?.attributes || []),
          mrp: Number(v.mrp || price),
          unit_price: prev && prev.unit_price > 0 ? prev.unit_price : price,
          sale_price: price,
          quantity: prev !== undefined ? prev.quantity : 0,
          selected: prev !== undefined ? prev.selected : false,
          packagings: resolveCatalogPackagings(v, product).packagings,
          rawVariant: v,
        };
      });
    });
  }, [isOpen, productId, rawVariants]);

  // Attribute Filters discovery: all distinct attributes and values across variants
  const attributeFilters = useMemo(() => {
    const map = new Map<string, Set<string>>();
    rawVariants.forEach((v: any) => {
      const attrsList = parseVariantAttributes(v);
      attrsList.forEach((a) => {
        if (!map.has(a.name)) {
          map.set(a.name, new Set());
        }
        map.get(a.name)!.add(a.value);
      });
    });

    const result: Array<{ name: string; allValues: string[] }> = [];
    map.forEach((vals, name) => {
      result.push({ name, allValues: Array.from(vals) });
    });
    return result;
  }, [rawVariants]);

  // Multi-select active filters: attributeName -> string[] of selected values
  const [activeAttrFilters, setActiveAttrFilters] = useState<Record<string, string[]>>({});
  const [searchFilter, setSearchFilter] = useState('');
  const [quickFillQty, setQuickFillQty] = useState<number>(10);

  // Excel Drag State
  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null);
  const [dragCurrentIndex, setDragCurrentIndex] = useState<number | null>(null);
  const [dragValue, setDragValue] = useState<number>(1);
  const isDragging = dragStartIndex !== null;

  // Reset modal-specific filters when opened or product changes
  useEffect(() => {
    if (isOpen) {
      setActiveAttrFilters({});
      setSearchFilter('');
      setDragStartIndex(null);
      setDragCurrentIndex(null);
    }
  }, [isOpen, product?.id]);

  // Dynamic dependent/cascading options computation for each attribute facet
  const getOptionsForAttribute = useCallback(
    (targetAttrName: string, allValues: string[]): AttributeOptionItem[] => {
      const candidateRows = rows.filter((r) => {
        if (searchFilter.trim()) {
          const q = searchFilter.toLowerCase().trim();
          const inName = r.name.toLowerCase().includes(q);
          const inSku = r.sku_code.toLowerCase().includes(q);
          const inAttr = r.attributes.some((a) => a.value.toLowerCase().includes(q));
          if (!inName && !inSku && !inAttr) return false;
        }

        for (const [attrName, selectedVals] of Object.entries(activeAttrFilters)) {
          if (attrName !== targetAttrName && selectedVals && selectedVals.length > 0) {
            const match = r.attributes.some((a) => a.name === attrName && selectedVals.includes(a.value));
            if (!match) return false;
          }
        }
        return true;
      });

      const countsMap = new Map<string, number>();
      candidateRows.forEach((r) => {
        r.attributes.forEach((a) => {
          if (a.name === targetAttrName) {
            countsMap.set(a.value, (countsMap.get(a.value) || 0) + 1);
          }
        });
      });

      return allValues
        .map((val) => {
          const count = countsMap.get(val) || 0;
          return {
            value: val,
            count,
            isAvailable: count > 0,
          };
        })
        .sort((a, b) => {
          if (a.isAvailable && !b.isAvailable) return -1;
          if (!a.isAvailable && b.isAvailable) return 1;
          return b.count - a.count || String(a.value ?? '').localeCompare(String(b.value ?? ''));
        });
    },
    [rows, activeAttrFilters, searchFilter]
  );

  // Auto-prune any selected values that no longer have any matching variants due to other filters
  useEffect(() => {
    setActiveAttrFilters((prev) => {
      let hasChanges = false;
      const next: Record<string, string[]> = {};

      for (const [attrName, selectedVals] of Object.entries(prev)) {
        if (!selectedVals || selectedVals.length === 0) continue;

        const candidateRows = rows.filter((r) => {
          for (const [otherName, otherVals] of Object.entries(prev)) {
            if (otherName !== attrName && otherVals && otherVals.length > 0) {
              const match = r.attributes.some((a) => a.name === otherName && otherVals.includes(a.value));
              if (!match) return false;
            }
          }
          return true;
        });

        const validValsSet = new Set<string>();
        candidateRows.forEach((r) => {
          r.attributes.forEach((a) => {
            if (a.name === attrName) validValsSet.add(a.value);
          });
        });

        const validSelected = selectedVals.filter((v) => validValsSet.has(v));
        if (validSelected.length !== selectedVals.length) {
          hasChanges = true;
        }
        if (validSelected.length > 0) {
          next[attrName] = validSelected;
        }
      }

      return hasChanges ? next : prev;
    });
  }, [rows, activeAttrFilters]);

  // Filtered rows matching multi-select attribute filters and text search
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      for (const [attrName, selectedVals] of Object.entries(activeAttrFilters)) {
        if (selectedVals && selectedVals.length > 0) {
          const match = r.attributes.some((a) => a.name === attrName && selectedVals.includes(a.value));
          if (!match) return false;
        }
      }
      if (searchFilter.trim()) {
        const q = searchFilter.toLowerCase().trim();
        const inName = r.name.toLowerCase().includes(q);
        const inSku = r.sku_code.toLowerCase().includes(q);
        const inAttr = r.attributes.some((a) => a.value.toLowerCase().includes(q));
        if (!inName && !inSku && !inAttr) return false;
      }
      return true;
    });
  }, [rows, activeAttrFilters, searchFilter]);

  // Window mouseup listener to commit Excel drag fill
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseUp = () => {
      if (dragStartIndex !== null && dragCurrentIndex !== null) {
        const minIdx = Math.min(dragStartIndex, dragCurrentIndex);
        const maxIdx = Math.max(dragStartIndex, dragCurrentIndex);

        const targetIds = new Set<string>();
        for (let i = minIdx; i <= maxIdx; i++) {
          if (filteredRows[i]) {
            targetIds.add(filteredRows[i].id);
          }
        }

        setRows((prev) =>
          prev.map((r) => {
            if (targetIds.has(r.id)) {
              return {
                ...r,
                quantity: dragValue,
                selected: dragValue > 0,
              };
            }
            return r;
          })
        );
      }
      setDragStartIndex(null);
      setDragCurrentIndex(null);
    };

    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStartIndex, dragCurrentIndex, dragValue, filteredRows]);

  const handleToggleRow = (id: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextSelected = !r.selected;
          return {
            ...r,
            selected: nextSelected,
            quantity: nextSelected && r.quantity === 0 ? 1 : r.quantity,
          };
        }
        return r;
      })
    );
  };

  const handleSelectAllFiltered = (selected: boolean) => {
    const filteredIds = new Set(filteredRows.map((r) => r.id));
    const defaultFill = quickFillQty > 0 ? quickFillQty : 1;
    setRows((prev) =>
      prev.map((r) => {
        if (filteredIds.has(r.id)) {
          return {
            ...r,
            selected,
            quantity: selected && r.quantity === 0 ? defaultFill : selected ? r.quantity : 0,
          };
        }
        return r;
      })
    );
  };

  const handleQuantityChange = (id: string, qty: number) => {
    const cleanQty = isNaN(qty) || qty < 0 ? 0 : qty;
    setRows((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          return {
            ...r,
            quantity: cleanQty,
            selected: cleanQty > 0,
          };
        }
        return r;
      })
    );
  };

  const handleRateChange = (id: string, rate: number) => {
    const cleanRate = isNaN(rate) || rate < 0 ? 0 : rate;
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, unit_price: cleanRate } : r))
    );
  };

  const handleApplyQuickFill = () => {
    if (quickFillQty <= 0) return;
    const targetIds = new Set(filteredRows.filter((r) => r.selected).map((r) => r.id));
    const effectiveIds = targetIds.size > 0 ? targetIds : new Set(filteredRows.map((r) => r.id));

    setRows((prev) =>
      prev.map((r) => {
        if (effectiveIds.has(r.id)) {
          return {
            ...r,
            quantity: quickFillQty,
            selected: true,
          };
        }
        return r;
      })
    );
  };

  const handleDoubleFillDown = (startIndex: number, val: number) => {
    const fillVal = val > 0 ? val : 1;
    const targetIds = new Set(filteredRows.slice(startIndex).map((r) => r.id));
    setRows((prev) =>
      prev.map((r) => {
        if (targetIds.has(r.id)) {
          return {
            ...r,
            quantity: fillVal,
            selected: true,
          };
        }
        return r;
      })
    );
  };

  const selectedRows = useMemo(() => rows.filter((r) => r.selected && r.quantity > 0), [rows]);
  const totalSelectedUnits = useMemo(() => {
    return selectedRows.reduce((sum, r) => sum + Number(r.quantity || 0), 0);
  }, [selectedRows]);
  const totalEstimatedAmount = useMemo(() => {
    return selectedRows.reduce((sum, r) => sum + Number(r.quantity || 0) * Number(r.unit_price || 0), 0);
  }, [selectedRows]);

  const handleAddAndClose = () => {
    if (selectedRows.length === 0) return;

    const itemsToAdd: VoucherLineItem[] = selectedRows.map((r) => {
      const { packagings: resolvedPackagings, defaultName: resolvedUnitName, defaultSize: resolvedUnitSize } =
        resolveCatalogPackagings(r.rawVariant || r, product);
      const taxRate = Number(
        r.rawVariant?.tax_percent ?? r.rawVariant?.tax_rate ?? product?.tax_percent ?? product?.tax_rate ?? product?.gst_rate ?? 0
      );
      const subtotal = r.quantity * r.unit_price;
      const taxAmt = (subtotal * taxRate) / 100;
      const lineTotal = subtotal + taxAmt;

      const hsnCode = String(
        r.rawVariant?.hsn ||
        r.rawVariant?.hsn_code ||
        product?.hsn_code ||
        product?.hsn ||
        ''
      ).trim();

      return {
        variant_id: r.id,
        product_id: String(product?.id || ''),
        sku_code: r.sku_code,
        hsn_code: hsnCode || undefined,
        product_name: r.name || product?.name || 'Product',
        quantity: r.quantity,
        packaging_name: resolvedUnitName,
        packaging_size: resolvedUnitSize,
        packagings: resolvedPackagings,
        unit_price: r.unit_price,
        tax_percent: taxRate,
        tax_amount: taxAmt,
        discount_percent: 0,
        discount_amount: 0,
        line_total: lineTotal,
        mrp: r.mrp,
      };
    });

    onAddVariants(itemsToAdd);
    onClose();
  };

  const [isCreateVariantOpen, setIsCreateVariantOpen] = useState(false);

  const handleAppendCreatedVariant = useCallback(
    (v: any) => {
      if (!v) return;
      const vId = String(v.id || v.variant_id || v.ID || v.sku_code || v.sku || Date.now());
      const attrsList = parseVariantAttributes(v);
      const price = Number(
        v.purchase_price ?? v.sale_price ?? v.mrp ?? product?.sale_price ?? product?.price ?? 0
      );
      const newRow: VariantRowState = {
        id: vId,
        name: v.name || `${product?.name || 'Product'} - ${v.sku_code || 'Variant'}`,
        sku_code: v.sku_code || v.sku || '',
        attributes: attrsList,
        mrp: Number(v.mrp || price),
        unit_price: price,
        sale_price: Number(v.sale_price || price),
        quantity: 1,
        selected: true,
        packagings: resolveCatalogPackagings(v, product).packagings,
        rawVariant: v,
      };
      setRows((prev) => {
        if (prev.some((r) => r.id === vId)) return prev;
        return [...prev, newRow];
      });
    },
    [product]
  );

  const isRowInDragRange = (idx: number) => {
    if (dragStartIndex === null || dragCurrentIndex === null) return false;
    const min = Math.min(dragStartIndex, dragCurrentIndex);
    const max = Math.max(dragStartIndex, dragCurrentIndex);
    return idx >= min && idx <= max;
  };

  const isAllFilteredSelected = filteredRows.length > 0 && filteredRows.every((r) => r.selected);

  return {
    rows,
    attributeFilters,
    activeAttrFilters,
    setActiveAttrFilters,
    searchFilter,
    setSearchFilter,
    quickFillQty,
    setQuickFillQty,
    filteredRows,
    isDragging,
    dragValue,
    selectedRows,
    totalSelectedUnits,
    totalEstimatedAmount,
    getOptionsForAttribute,
    handleToggleRow,
    handleSelectAllFiltered,
    handleQuantityChange,
    handleRateChange,
    handleApplyQuickFill,
    handleDoubleFillDown,
    handleAddAndClose,
    isRowInDragRange,
    isAllFilteredSelected,
    setDragStartIndex,
    setDragCurrentIndex,
    setDragValue,
    isCreateVariantOpen,
    setIsCreateVariantOpen,
    handleAppendCreatedVariant,
  };
}
