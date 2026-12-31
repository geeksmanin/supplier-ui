import React, { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { fetchInventorySettings, submitDirectReceive } from '@geeksman/inventory';
import type { DirectReceiveItemLine, DirectReceiveModalProps } from '../components/DirectReceiveModal.types';

function mapInitialLines(items: DirectReceiveItemLine[], poNumber: string): DirectReceiveItemLine[] {
  const today = new Date().toISOString().split('T')[0];
  const twoYearsLater = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 2).toISOString().split('T')[0];
  return items.map((item) => ({
    ...item,
    accepted_qty: item.accepted_qty ?? item.ordered_qty ?? 1,
    rejected_qty: item.rejected_qty ?? 0,
    batch_code: item.batch_code || `BATCH-${poNumber || 'INBOUND'}`,
    mfg_date: item.mfg_date || today,
    expiry_date: item.expiry_date || twoYearsLater,
    mrp: item.mrp || 0,
  }));
}

export function useDirectReceive({
  onClose,
  poId,
  poNumber,
  supplierId,
  supplierName,
  items: initialItems,
  onSuccess,
}: DirectReceiveModalProps) {
  const { showToast } = useToast();
  const [lines, setLines] = useState<DirectReceiveItemLine[]>(() => mapInitialLines(initialItems, poNumber));
  const [locations, setLocations] = useState<{ label: string; value: string }[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialItems && initialItems.length > 0) {
      setLines(mapInitialLines(initialItems, poNumber));
    }
  }, [initialItems, poNumber]);

  useEffect(() => {
    const loadLocationsAndSettings = async () => {
      try {
        const [locRes, settingsRes] = await Promise.allSettled([
          fetchLocationsList({ limit: 200 }),
          fetchInventorySettings(),
        ]);

        let defaultGateLocId = '';
        if (settingsRes.status === 'fulfilled') {
          const sData = settingsRes.value;
          defaultGateLocId = sData?.default_gate_location_id?.String || sData?.default_gate_location_id || '';
        }

        if (locRes.status === 'fulfilled') {
          const raw = locRes.value as any;
          const locList = Array.isArray(raw) ? raw : raw?.items || [];
          if (Array.isArray(locList) && locList.length > 0) {
            const opts = locList.map((loc: any) => ({
              value: String(loc.id),
              label: `${loc.name} (${loc.code})`,
            }));
            setLocations(opts);
            const matchedDefault = opts.find((o) => String(o.value) === String(defaultGateLocId));
            setSelectedLocation(matchedDefault ? matchedDefault.value : opts[0].value);
          } else {
            setLocations([]);
            setSelectedLocation('');
          }
        }
      } catch {
        setLocations([]);
        setSelectedLocation('');
      }
    };
    loadLocationsAndSettings();
  }, []);

  const updateLine = (idx: number, field: keyof DirectReceiveItemLine, val: any) => {
    setLines((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocation) {
      showToast('Please select a destination receiving location', 'error');
      return;
    }
    setSubmitting(true);
    try {
      for (const line of lines) {
        const accepted = Number(line.accepted_qty);
        if (accepted > 0) {
          await submitDirectReceive({
            po_id: String(poId),
            po_number: poNumber,
            supplier_id: String(supplierId || ''),
            supplier_name: supplierName || '',
            variant_id: line.variant_id,
            location_id: selectedLocation,
            quantity: accepted,
            batch_code: line.batch_code || `BATCH-${poNumber || 'DEFAULT'}`,
            cost_price: Number(line.mrp || 0),
            mfg_date: line.mfg_date ? new Date(line.mfg_date).toISOString() : undefined,
            expiry_date: line.expiry_date ? new Date(line.expiry_date).toISOString() : undefined,
            rejection_reason: line.rejection_reason || undefined,
          });
        }
      }

      showToast(`Inbound receipt confirmed for PO #${poNumber}! Stock and PO status updated.`, 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to complete inbound receipt', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    lines,
    locations,
    selectedLocation,
    setSelectedLocation,
    submitting,
    updateLine,
    handleReceiveSubmit,
  };
}
