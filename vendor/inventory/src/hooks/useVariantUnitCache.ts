import { useState, useEffect, useRef } from 'react';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { resolveItemUnit } from './useInventoryAgent';

export function useVariantUnitCache(messages: any[], productsList?: any[]) {
  const [variantUnitCache] = useState<Map<string, string>>(() => new Map());
  const [, setUnitRefreshTick] = useState(0);
  const attemptedKeysRef = useRef<Set<string>>(new Set());

  // Populate from productsList first if available
  useEffect(() => {
    if (!productsList || productsList.length === 0) return;
    for (const p of productsList) {
      const u = resolveItemUnit(p);
      if (u && u.toLowerCase() !== 'units') {
        const idKey = String(p.variant_id || p.id || '');
        const nameKey = (p.variant_name || p.name || p.label || '').trim().toLowerCase();
        if (idKey) variantUnitCache.set(idKey, u);
        if (nameKey) variantUnitCache.set(nameKey, u);
      }
    }
  }, [productsList, variantUnitCache]);

  useEffect(() => {
    if (!messages || messages.length === 0) return;

    const pendingLookups: Array<{ query: string; variantId?: string }> = [];
    for (const msg of messages) {
      const meta = typeof msg.metadata === 'string'
        ? (() => { try { return JSON.parse(msg.metadata); } catch { return null; } })()
        : msg.metadata;
      const vId = meta?.variant_id || msg.variant_id;
      let itemName = msg.item_name || meta?.item_name || '';
      if (!itemName && msg.content) {
        const itemMatch = String(msg.content).match(/\bof\s+([^\n\(\r\•]+)/i);
        if (itemMatch) {
          itemName = itemMatch[1].trim();
        }
      }
      const key = vId ? String(vId) : (itemName ? itemName.trim().toLowerCase() : '');
      const existingUnit = (msg as any).unit_name || (msg as any).unit || (msg as any).base_unit || meta?.unit_name || meta?.unit || meta?.base_unit || '';
      if (key && (!existingUnit || existingUnit.toLowerCase() === 'units') && !variantUnitCache.has(key) && !attemptedKeysRef.current.has(key)) {
        attemptedKeysRef.current.add(key);
        pendingLookups.push({ query: itemName || '', variantId: vId ? String(vId) : undefined });
      }
    }

    if (pendingLookups.length === 0) return;

    let isMounted = true;
    (async () => {
      for (const item of pendingLookups.slice(0, 10)) {
        try {
          let raw: any = null;
          const searchQuery = item.query || item.variantId;
          if (searchQuery) {
            const res = await fetchCatalogueVariants({ search: searchQuery, limit: 1 });
            raw = Array.isArray(res) ? res[0] : (res?.data && Array.isArray(res.data) ? res.data[0] : null);
          }
          if (raw) {
            const u = resolveItemUnit(raw);
            if (u && u.toLowerCase() !== 'units') {
              const k1 = String(raw.variant_id || raw.id || item.variantId || '');
              const k2 = (raw.name || raw.variant_name || item.query || '').trim().toLowerCase();
              if (k1) variantUnitCache.set(k1, u);
              if (k2) variantUnitCache.set(k2, u);
              if (item.query) variantUnitCache.set(item.query.trim().toLowerCase(), u);
            }
          }
        } catch {
          // ignore lookup errors
        }
      }
      if (isMounted) {
        setUnitRefreshTick((prev) => prev + 1);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [messages, variantUnitCache]);

  return { variantUnitCache };
}
