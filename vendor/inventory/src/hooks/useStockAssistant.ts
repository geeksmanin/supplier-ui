import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient, useToast, fetchLocationsList } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchHierarchicalStockBalance } from './useInventoryStock';

export interface MappedCatalogueProduct {
  id: string;
  variant_id: string;
  name: string;
  variant_name: string;
  title: string;
  label: string;
  value: string;
  sku_code: string;
  barcode: string;
  unit?: string;
  base_unit?: string;
  unit_name: string;
  available_quantity: number;
  packings: any[];
  mrp: number;
  sale_price: number;
}

export interface ParsedPacking {
  name: string;
  size: number;
  baseUnit?: string;
}

export async function postStockMovementApi(payload: any): Promise<any> {
  const res = await apiClient.post('/inventory/stock-movement', payload);
  return res;
}

export function parsePackingString(packingStr?: string): { packings: ParsedPacking[]; baseUnit?: string } {
  if (!packingStr || typeof packingStr !== 'string') return { packings: [] };
  const clean = packingStr.trim();
  if (!clean || clean.toLowerCase() === '[none]' || clean.toLowerCase() === 'none') return { packings: [] };

  const parts = clean.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  const packings: ParsedPacking[] = [];
  let detectedBaseUnit: string | undefined;

  for (const part of parts) {
    const slashMatch = part.match(/^(\d+(?:\.\d+)?)\s*([A-Za-z]+)?\s*\/\s*([A-Za-z0-9_\- ]+)$/);
    if (slashMatch) {
      const size = parseFloat(slashMatch[1]);
      const baseUom = slashMatch[2] ? slashMatch[2].trim() : undefined;
      const packName = slashMatch[3].trim();
      if (baseUom && !detectedBaseUnit && !/^(units?|stock)$/i.test(baseUom)) {
        detectedBaseUnit = baseUom;
      }
      packings.push({
        name: packName,
        size,
        baseUnit: baseUom,
      });
      continue;
    }

    const xMatch = part.match(/^(\d+)\s*[xX*]\s*(\d+)\s*([A-Za-z]+)?$/);
    if (xMatch) {
      const m1 = parseInt(xMatch[1], 10);
      const m2 = parseInt(xMatch[2], 10);
      const uom = xMatch[3] ? xMatch[3].trim() : undefined;
      if (uom && !detectedBaseUnit && !/^(units?|stock)$/i.test(uom)) {
        detectedBaseUnit = uom;
      }
      packings.push({
        name: 'Pack',
        size: m1 * m2,
        baseUnit: uom,
      });
    }
  }

  return { packings, baseUnit: detectedBaseUnit };
}

export function mapVariantToEntity(item: any): MappedCatalogueProduct {
  const variantId = String(item.variant_id || item.id || '');
  const variantName = item.variant_name || item.name || item.title || item.product?.title || `Variant #${variantId}`;
  const sku = item.sku_code || item.sku || '';
  const barcode = item.barcode || (Array.isArray(item.barcodes) && item.barcodes[0]) || '';
  const label = variantName + (sku ? ` (${sku})` : barcode ? ` (${barcode})` : '');

  const rawPackingStr = (typeof item.packings === 'string' ? item.packings : '') || item.packing || item.Packing || item.custom_fields?.Packing || '';
  const parsed = parsePackingString(rawPackingStr);
  const effectivePackings = (Array.isArray(item.packings) && item.packings.length > 0) ? item.packings : parsed.packings;

  let unitCandidate = item.unit || item.base_unit || item.unit_name || item.UnitName || item.BaseUnit || item.uom || item.UOM || item.Unit?.name || '';
  if (!unitCandidate || unitCandidate.toLowerCase() === 'units') {
    if (parsed.baseUnit) {
      unitCandidate = parsed.baseUnit;
    } else if (effectivePackings.length > 0) {
      const basePack = effectivePackings.find((p: any) => Number(p.size) === 1);
      if (basePack?.name) unitCandidate = basePack.name;
    }
  }
  const unit = unitCandidate && unitCandidate.toLowerCase() !== 'units' ? unitCandidate : 'Units';

  return {
    id: variantId,
    variant_id: variantId,
    name: variantName,
    variant_name: variantName,
    title: variantName,
    label,
    value: variantId,
    sku_code: sku,
    barcode,
    unit,
    base_unit: unit,
    unit_name: unit,
    available_quantity: Number(item.available_quantity || item.stock || item.on_hand_quantity || 0),
    packings: effectivePackings,
    mrp: item.mrp || 0,
    sale_price: item.sale_price || 0,
  };
}

export interface StockMovementPayload {
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER' | 'DAMAGED';
  variant_id: string | number;
  item_name?: string;
  sku_code?: string;
  unit?: string;
  unit_name?: string;
  batch_code?: string;
  reference_number?: string;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
  quantity: number;
  narration?: string;
  photos?: string[];
  balance_photos?: string[];
  client_msg_id?: string;
}

export interface StockVoucherMetadata {
  type: 'stock_voucher';
  voucher_number: string;
  client_msg_id?: string;
  status?: 'pending' | 'confirmed' | 'failed' | string;
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER' | 'DAMAGED';
  item_name: string;
  variant_id: string | number;
  sku_code?: string;
  batch_code: string;
  reference_number?: string;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
  quantity: number;
  running_balance?: number;
  total_available_stock?: number;
  unit?: string;
  base_unit?: string;
  unit_name?: string;
  narration?: string;
  photos?: string[];
  balance_photos?: string[];
  timestamp: string;
}

export function useStockAssistant(
  onPostMessage?: (content: string, metadata?: any) => Promise<void>,
  onUpdateMessage?: (clientMsgId: string, updatedMetadata: any) => void
) {
  const { showToast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [itemsList, setItemsList] = useState<any[]>([]);
  const [warehousesList, setWarehousesList] = useState<any[]>([]);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [settings, setSettings] = useState<any>(null);

  // Pre-load items and warehouses for the quick action drawer
  const loadMasterData = useCallback(async () => {
    try {
      const [variantsRes, rawLocs, settingsRes] = await Promise.all([
        fetchCatalogueVariants({ limit: 100 }),
        fetchLocationsList({ limit: 1000 }),
        apiClient.get('/inventory/agent-settings')
          .catch(() => apiClient.get('/api/v1/inventory/agent-settings'))
          .catch(() => null),
      ]);

      const rawItems = Array.isArray(variantsRes)
        ? variantsRes
        : (variantsRes?.data && Array.isArray(variantsRes.data))
        ? variantsRes.data
        : [];
      const mappedItems = rawItems.map(mapVariantToEntity);
      const locs = Array.isArray(rawLocs)
        ? rawLocs.map((l: any) => ({
            id: String(l.id || l.code || ''),
            code: String(l.code || l.id || ''),
            name: String(l.name || l.code || l.id || 'Warehouse'),
            business_code: l.business_code || (typeof l.Audit === 'object' && l.Audit?.BusinessCode?.String) || '',
            parent_id: l.parent_id?.String || l.parent_id || null,
            role: String(l.role || l.Role || ''),
            is_sellable: Boolean(l.is_sellable ?? l.IsSellable),
          }))
        : [];
      const st = settingsRes?.data?.data || null;

      if (isMountedRef.current) {
        setItemsList(mappedItems);
        setWarehousesList(locs);
        if (st) setSettings(st);
      }
    } catch (err) {
      console.warn('Failed to load master data in useStockAssistant', err);
    }
  }, []);

  const searchProducts = useCallback(async (query: string): Promise<any[]> => {
    try {
      const res = await fetchCatalogueVariants({ search: query.trim(), limit: 30 });
      const rawItems = Array.isArray(res)
        ? res
        : (res?.data && Array.isArray(res.data))
        ? res.data
        : [];
      return rawItems.map(mapVariantToEntity);
    } catch {
      return [];
    }
  }, []);

  const lookupBarcode = useCallback(async (barcode: string): Promise<any | null> => {
    try {
      const cleanBarcode = barcode.trim();
      let res = await fetchCatalogueVariants({ barcode: cleanBarcode, limit: 1 });
      let rawItems = Array.isArray(res)
        ? res
        : (res?.data && Array.isArray(res.data))
        ? res.data
        : [];
      if (rawItems.length === 0) {
        res = await fetchCatalogueVariants({ search: cleanBarcode, limit: 1 });
        rawItems = Array.isArray(res)
          ? res
          : (res?.data && Array.isArray(res.data))
          ? res.data
          : [];
      }
      if (rawItems.length > 0) {
        return mapVariantToEntity(rawItems[0]);
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const fetchStockBreakdown = useCallback(async (variantId: string | number) => {
    try {
      const res = await apiClient.get('/inventory/stocks/breakdown', { params: { variant_id: variantId } })
        .catch(() => apiClient.get('/api/v1/inventory/stocks/breakdown', { params: { variant_id: variantId } }));
      return res?.data?.data || res?.data || null;
    } catch (err) {
      console.warn('Failed to fetch stock breakdown:', err);
      return null;
    }
  }, []);

  const updateAgentSettings = useCallback(async (newSettings: any): Promise<boolean> => {
    try {
      const res = await apiClient.put('/inventory/agent-settings', newSettings)
        .catch(() => apiClient.put('/api/v1/inventory/agent-settings', newSettings));
      if (res?.data) {
        setSettings(newSettings);
        showToast('Agent Stock settings updated successfully', 'success');
        return true;
      }
      return false;
    } catch (err) {
      console.warn('Failed to update agent settings:', err);
      showToast('Failed to save settings', 'error');
      return false;
    }
  }, [showToast]);

  const fetchLocations = useCallback(async (): Promise<any[]> => {
    try {
      const rawLocs = await fetchLocationsList({ limit: 1000 });
      const mappedLocs = Array.isArray(rawLocs)
        ? rawLocs.map((l: any) => ({
            id: String(l.id || l.code || ''),
            code: String(l.code || l.id || ''),
            name: String(l.name || l.code || l.id || 'Warehouse'),
            business_code: l.business_code || (typeof l.Audit === 'object' && l.Audit?.BusinessCode?.String) || '',
            parent_id: l.parent_id?.String || l.parent_id || null,
            role: String(l.role || l.Role || ''),
            is_sellable: Boolean(l.is_sellable ?? l.IsSellable),
          }))
        : [];
      if (mappedLocs.length > 0 && isMountedRef.current) {
        setWarehousesList(mappedLocs);
      }
      return mappedLocs;
    } catch (err) {
      console.warn('Failed to load locations:', err);
      return [];
    }
  }, []);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

async function handleLowStockQuery(post: (msg: string) => Promise<void>) {
  const res = await apiClient.get('/inventory/stocks', { params: { limit: 50 } })
    .catch(() => apiClient.get('/api/v1/inventory/stocks', { params: { limit: 50 } }))
    .catch(() => ({ data: { data: [] } }));
  const allStocks: any[] = res?.data?.data || [];
  const lowStocks = allStocks.filter(
    (s: any) => Number(s.available_quantity || 0) <= 10
  );

  if (lowStocks.length === 0) {
    await post('✅ All warehouse stock levels are healthy! No items currently below reorder thresholds.');
    return;
  }
  const lines = lowStocks
    .slice(0, 5)
    .map(
      (s: any) =>
        `• ${s.item_name || s.variant_name || `Item #${s.variant_id}`}: ${s.available_quantity || 0} units left (Location: ${s.location_id || 'Main'})`
    )
    .join('\n');
  await post(`⚠️ Found ${lowStocks.length} item(s) in low stock or out of stock:\n\n${lines}\n\nSwitch to the STOCK & LEDGER tab for full details.`);
}

async function handleExpiringBatchesQuery(post: (msg: string) => Promise<void>) {
  const res = await apiClient.get('/inventory/batches/expiring', { params: { days: 30 } })
    .catch(() => apiClient.get('/inventory/batches', { params: { limit: 50 } }))
    .catch(() => ({ data: { data: [] } }));
  const batches: any[] = res?.data?.data || [];

  if (batches.length === 0) {
    await post('✅ No batches found expiring within the next 30 days.');
    return;
  }
  const list = batches
    .slice(0, 5)
    .map((b: any) => `• Batch ${b.batch_code || b.name}: Qty ${b.available_quantity || 0}`)
    .join('\n');
  await post(`⏳ Batches nearing expiry:\n\n${list}\n\nCheck the Batch Stock section in the STOCK & LEDGER tab for full lot tracking.`);
}

async function handleSummaryQuery(post: (msg: string) => Promise<void>, warehousesCount: number) {
  const res = await fetchHierarchicalStockBalance()
    .catch(() => apiClient.get('/inventory/stock-ledgers/total'))
    .catch(() => ({ data: { data: { total_on_hand: 0, total_available: 0 } } }));
  const data = res?.data?.data || {};

  await post(
    `📊 Warehouse Stock Balance Summary:\n• Total On Hand: ${data.total_on_hand ?? 'Active'}\n• Total Available: ${data.total_available ?? 'Active'}\n• Locations Tracked: ${warehousesCount} warehouse(s)`
  );
}

async function handleCatalogueStockQuery(queryText: string, post: (msg: string) => Promise<void>) {
  const cleanSearch = queryText
    .replace(/^(check|show|tell me|get|view)?\s*(the)?\s*(live\s*)?stock\s*(level|levels|status|breakdown)?\s*(for|of|in)?\s*/i, '')
    .trim();
  const variantsRes = await fetchCatalogueVariants({ search: cleanSearch, limit: 10 });
  const rawItems = Array.isArray(variantsRes)
    ? variantsRes
    : (variantsRes?.data && Array.isArray(variantsRes.data))
    ? variantsRes.data
    : [];

  if (rawItems.length === 0) {
    await post(`🔍 I couldn't find any products matching "${cleanSearch}". Try searching by SKU code or product name.`);
    return;
  }

  const item = rawItems[0];
  const vId = String(item.variant_id || item.id);
  const bdRes = await apiClient.get('/inventory/stocks/breakdown', { params: { variant_id: vId } })
    .catch(() => apiClient.get('/api/v1/inventory/stocks/breakdown', { params: { variant_id: vId } }))
    .catch(() => null);
  const bd = bdRes?.data?.data || bdRes?.data || null;

  const name = item.variant_name || item.name || item.title || `Item #${vId}`;
  const sku = item.sku_code || item.sku || '';
  const unit = item.unit_name || item.uom || 'units';

  const storageQty = bd?.storage ?? Number(item.available_quantity || 0);
  const gateQty = bd?.gate_entry ?? 0;
  const qcQty = bd?.qc_quarantine ?? 0;
  const reservedQty = bd?.reserved ?? 0;
  const damagedQty = bd?.damaged ?? 0;
  const totalStock = bd?.total_stock ?? (storageQty + gateQty + qcQty + reservedQty + damagedQty);

  const status = totalStock > 10 ? '🟢 In Stock' : totalStock > 0 ? '🟡 Low Stock' : '🔴 Out of Stock';

  await post(
    `📦 Live Stock Details for ${name}:\n` +
    `• SKU: ${sku || 'N/A'}\n` +
    `• Total Stock: ${totalStock} ${unit}\n` +
    `• Storage (Available): ${storageQty} ${unit}\n` +
    `• Gate Entry (Dock): ${gateQty} ${unit}\n` +
    `• QC Quarantine: ${qcQty} ${unit}\n` +
    `• Reserved: ${reservedQty} ${unit}\n` +
    `• Damaged / Scrap: ${damagedQty} ${unit}\n` +
    `• Status: ${status}\n\n` +
    `Open the STOCK & LEDGER tab to view double-entry ledger history.`
  );
}

  // Handle Natural Language Queries
  const handleQuery = useCallback(
    async (queryText: string) => {
      if (!queryText.trim() || !onPostMessage) return;
      const q = queryText.toLowerCase().trim();

      // Post the user's question first
      await onPostMessage(queryText);

      setProcessing(true);
      try {
        if (q.includes('low stock') || q.includes('out of stock')) {
          await handleLowStockQuery(onPostMessage);
        } else if (q.includes('expiring') || q.includes('batch')) {
          await handleExpiringBatchesQuery(onPostMessage);
        } else if (q.includes('summary')) {
          await handleSummaryQuery(onPostMessage, warehousesList.length);
        } else {
          await handleCatalogueStockQuery(queryText, onPostMessage);
        }
      } catch (err: any) {
        await onPostMessage(
          `⚠️ Unable to complete stock query: ${err?.message || 'Server error'}. Please try again.`
        );
      } finally {
        if (isMountedRef.current) {
          setProcessing(false);
        }
      }
    },
    [onPostMessage, warehousesList.length]
  );

  // Execute Stock In / Stock Out Movement with Optimistic Outbox Pattern
  const executeStockMovement = useCallback(
    async (payload: StockMovementPayload): Promise<boolean> => {
      setProcessing(true);
      const clientMsgId = payload.client_msg_id || `outbox-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const itemName = payload.item_name || 'Item';
      const locName = warehousesList.find((w) => w.id === payload.location_id)?.name || 'Main Warehouse';

      let defaultNarration = 'Stock movement via Agent Stock';
      if (payload.operation === 'STOCK_IN') defaultNarration = 'Stock inward via Agent Stock';
      if (payload.operation === 'STOCK_OUT') defaultNarration = 'Stock outward via Agent Stock';
      if (payload.operation === 'STOCK_TRANSFER') defaultNarration = 'Stock transfer via Agent Stock';
      if (payload.operation === 'DAMAGED') defaultNarration = 'Damaged stock to quarantine';

      // 1. Optimistic Outbox: immediately post pending card
      const unitLabel = payload.unit_name || payload.unit || 'units';
      const initialMetadata: StockVoucherMetadata = {
        type: 'stock_voucher',
        client_msg_id: clientMsgId,
        voucher_number: 'PENDING...',
        status: 'pending',
        operation: payload.operation,
        item_name: itemName,
        variant_id: payload.variant_id,
        sku_code: payload.sku_code,
        unit: unitLabel,
        unit_name: unitLabel,
        batch_code: payload.batch_code || 'DEFAULT',
        location_id: payload.location_id,
        location_name: locName,
        destination_location_id: payload.destination_location_id,
        quantity: Number(payload.quantity),
        narration: payload.narration || defaultNarration,
        photos: payload.photos || [],
        balance_photos: payload.balance_photos || [],
        timestamp: new Date().toISOString(),
      };

      const pendingContent = `⏳ [Pending] ${payload.operation.replace(/_/g, ' ')}: ${payload.quantity} ${unitLabel} of ${itemName}`;
      if (onPostMessage) {
        await onPostMessage(pendingContent, initialMetadata);
      }

      try {
        const res = await postStockMovementApi({
          operation: payload.operation,
          variant_id: String(payload.variant_id),
          quantity: Number(payload.quantity),
          unit_name: payload.unit_name || payload.unit || undefined,
          item_name: payload.item_name || itemName,
          sku_code: payload.sku_code || undefined,
          location_id: payload.location_id || undefined,
          location_name: payload.location_name || locName,
          destination_location_id: payload.destination_location_id || undefined,
          destination_location_name: payload.destination_location_name || undefined,
          batch_code: payload.batch_code || 'DEFAULT',
          narration: payload.narration || defaultNarration,
          photos: payload.photos || [],
          balance_photos: payload.balance_photos && payload.balance_photos.length > 0 ? payload.balance_photos : undefined,
          client_msg_id: clientMsgId,
        });

        const voucherNumber = res?.data?.data?.voucher_number || `VCH-${Date.now().toString().slice(-6)}`;

        const confirmedMetadata: StockVoucherMetadata = {
          ...initialMetadata,
          voucher_number: voucherNumber,
          status: 'confirmed',
        };

        if (onUpdateMessage) {
          onUpdateMessage(clientMsgId, confirmedMetadata);
        }

        showToast(
          `Voucher ${voucherNumber} successfully recorded in stock ledger!`,
          'success'
        );
        return true;
      } catch (err: any) {
        if (onUpdateMessage) {
          onUpdateMessage(clientMsgId, { ...initialMetadata, status: 'failed' });
        }
        showToast(
          `Failed to record stock movement: ${err?.message || 'Server error'}`,
          'error'
        );
        return false;
      } finally {
        if (isMountedRef.current) {
          setProcessing(false);
        }
      }
    },
    [onPostMessage, onUpdateMessage, warehousesList, showToast]
  );

  return {
    processing,
    itemsList,
    warehousesList,
    settings,
    searchProducts,
    lookupBarcode,
    fetchStockBreakdown,
    updateAgentSettings,
    fetchLocations,
    handleQuery,
    executeStockMovement,
    loadMasterData,
  };
}
