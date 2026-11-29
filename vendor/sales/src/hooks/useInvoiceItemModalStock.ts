import { useState, useEffect, useCallback } from 'react';
import { lookupHSNReference } from '@geeksman/catalogue';
import type {
  InventoryBatchUpdatedDetail,
  InventoryBatchUpdatedItem,
  InventorySerialUpdatedDetail,
} from '@geeksman/core-ui';

export type ModalStockBatch = InventoryBatchUpdatedItem;

export function useInvoiceItemModalStock(params: {
  isOpen: boolean;
  variantId: string;
  isBatchEnabled: boolean;
  isSerialEnabled: boolean;
  batchCode: string;
  locationId: string;
}) {
  const { isOpen, variantId, isBatchEnabled, isSerialEnabled, batchCode, locationId } = params;
  const [batches, setBatches] = useState<ModalStockBatch[]>([]);
  const [availableSerials, setAvailableSerials] = useState<string[]>([]);
  const [loadingHsn, setLoadingHsn] = useState(false);

  useEffect(() => {
    const vId = String(variantId || '').trim();
    if (!isOpen || !vId || !isBatchEnabled) {
      setBatches([]);
      return;
    }
    const onBatchUpdated = (e: CustomEvent<InventoryBatchUpdatedDetail>) => {
      const detail = e?.detail;
      if (detail && String(detail.variant_id) === vId && Array.isArray(detail.batches)) {
        setBatches(detail.batches);
      }
    };
    window.addEventListener('inventory_batch_updated', onBatchUpdated as EventListener);
    window.dispatchEvent(
      new CustomEvent('inventory_batch_request', {
        detail: { variant_id: vId, location_id: locationId || undefined },
      })
    );
    return () => window.removeEventListener('inventory_batch_updated', onBatchUpdated as EventListener);
  }, [isOpen, variantId, isBatchEnabled, locationId]);

  useEffect(() => {
    const vId = String(variantId || '').trim();
    if (!isOpen || !vId || !isSerialEnabled) {
      setAvailableSerials([]);
      return;
    }
    const onSerialUpdated = (e: CustomEvent<InventorySerialUpdatedDetail>) => {
      const detail = e?.detail;
      if (detail && String(detail.variant_id) === vId && Array.isArray(detail.serials)) {
        const list = detail.serials
          .map((s) => (typeof s === 'string' ? s : String(s?.barcode || s?.serial_no || '')))
          .filter(Boolean);
        setAvailableSerials(list);
      }
    };
    window.addEventListener('inventory_serial_updated', onSerialUpdated as EventListener);
    window.dispatchEvent(
      new CustomEvent('inventory_serial_request', {
        detail: {
          variant_id: vId,
          batch_code: batchCode || undefined,
          location_id: locationId || undefined,
        },
      })
    );
    return () => window.removeEventListener('inventory_serial_updated', onSerialUpdated as EventListener);
  }, [isOpen, variantId, isSerialEnabled, batchCode, locationId]);

  const resolveHsnTax = useCallback(async (hsnCode: string): Promise<number> => {
    if (!hsnCode) return 0;
    setLoadingHsn(true);
    try {
      const rec = await lookupHSNReference(hsnCode);
      return Number(rec?.igst) || 0;
    } catch {
      return 0;
    } finally {
      setLoadingHsn(false);
    }
  }, []);

  return {
    batches,
    availableSerials,
    loadingHsn,
    resolveHsnTax,
  };
}
