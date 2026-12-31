import React, { useState, useEffect, useMemo } from 'react';
import { apiClient, SelectOption, useToast } from '@geeksman/core-ui';
import { StockDimensionType } from '../components/StockLedgerView.types';
import { submitDirectReceive } from '../services/directReceiveService';

export type VoucherActionType = 'TRANSFER' | 'INWARD_RECEIPT' | 'ADJUSTMENT';

export interface UseQuickStockVoucherModalArgs {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  dimensionType?: StockDimensionType;
  activeAccountCode?: string;
  locationsList: SelectOption[];
  suppliersList: SelectOption[];
  customersList: SelectOption[];
  variantsList: SelectOption[];
}

export interface QuickStockVoucherModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  locationsList: SelectOption[];
  suppliersList: SelectOption[];
  variantsList: SelectOption[];
  actionType: VoucherActionType;
  submitting: boolean;
  variantId: string;
  fromLocationId: string;
  toLocationId: string;
  supplierId: string;
  batchCode: string;
  quantity: number;
  costPrice: number;
  poNumber: string;
  serialsText: string;
  narration: string;
  adjustmentDirection: 'GAIN' | 'LOSS';
  serialCount: number;
  onActionTypeChange: (val: VoucherActionType) => void;
  onVariantIdChange: (val: string) => void;
  onFromLocationIdChange: (val: string) => void;
  onToLocationIdChange: (val: string) => void;
  onSupplierIdChange: (val: string) => void;
  onBatchCodeChange: (val: string) => void;
  onQuantityChange: (val: number) => void;
  onCostPriceChange: (val: number) => void;
  onPoNumberChange: (val: string) => void;
  onSerialsTextChange: (val: string) => void;
  onNarrationChange: (val: string) => void;
  onAdjustmentDirectionChange: (val: 'GAIN' | 'LOSS') => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function useQuickStockVoucherModal({
  isOpen,
  onClose,
  onSuccess,
  dimensionType,
  activeAccountCode,
  locationsList,
  suppliersList,
  variantsList,
}: UseQuickStockVoucherModalArgs): QuickStockVoucherModalViewProps {
  const { showToast } = useToast();
  const [actionType, setActionType] = useState<VoucherActionType>('TRANSFER');
  const [submitting, setSubmitting] = useState(false);

  const [variantId, setVariantId] = useState('');
  const [fromLocationId, setFromLocationId] = useState('');
  const [toLocationId, setToLocationId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [batchCode, setBatchCode] = useState('DEFAULT');
  const [quantity, setQuantity] = useState<number>(1);
  const [costPrice, setCostPrice] = useState<number>(0);
  const [poNumber, setPoNumber] = useState('');
  const [serialsText, setSerialsText] = useState('');
  const [narration, setNarration] = useState('');
  const [adjustmentDirection, setAdjustmentDirection] = useState<'GAIN' | 'LOSS'>('GAIN');

  useEffect(() => {
    if (!isOpen) return;

    setVariantId(variantsList[0]?.value ? String(variantsList[0].value) : '');
    setQuantity(1);
    setBatchCode('DEFAULT');
    setSerialsText('');
    setNarration('');

    const cleanCode = (activeAccountCode || '').replace(/^(LOC-|GATE-|QC-|DMG-|SUPP-|CUST-)/, '');

    if (dimensionType === 'SUPPLIERS') {
      setActionType('INWARD_RECEIPT');
      setSupplierId(cleanCode || (suppliersList[0]?.value ? String(suppliersList[0].value) : ''));
      setToLocationId(locationsList[0]?.value ? String(locationsList[0].value) : '');
    } else if (dimensionType === 'CUSTOMERS') {
      setActionType('TRANSFER');
      setFromLocationId(locationsList[0]?.value ? String(locationsList[0].value) : '');
      setToLocationId(locationsList[1]?.value ? String(locationsList[1].value) : '');
    } else {
      setActionType('TRANSFER');
      setFromLocationId(cleanCode || (locationsList[0]?.value ? String(locationsList[0].value) : ''));
      const otherLoc = locationsList.find((l) => String(l.value) !== cleanCode);
      setToLocationId(otherLoc?.value ? String(otherLoc.value) : '');
    }
  }, [isOpen, dimensionType, activeAccountCode, locationsList, suppliersList, variantsList]);

  const parsedSerials = useMemo(
    () =>
      serialsText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    [serialsText]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantId) {
      showToast('Please select an item variant', 'error');
      return;
    }
    if (quantity <= 0) {
      showToast('Quantity must be greater than zero', 'error');
      return;
    }

    if (parsedSerials.length > 0 && parsedSerials.length !== quantity) {
      showToast(`Serial count (${parsedSerials.length}) does not match quantity (${quantity})`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (actionType === 'TRANSFER') {
        if (!fromLocationId || !toLocationId) {
          showToast('Source and destination locations are required', 'error');
          setSubmitting(false);
          return;
        }
        if (fromLocationId === toLocationId) {
          showToast('Source and destination locations cannot be identical', 'error');
          setSubmitting(false);
          return;
        }

        await apiClient.post('/inventory/transfers/internal', {
          variant_id: variantId,
          from_location_id: fromLocationId,
          to_location_id: toLocationId,
          batch_code: batchCode || 'DEFAULT',
          quantity: Number(quantity),
          serial_numbers: parsedSerials,
          narration: narration || `Transfer ${quantity} from ${fromLocationId} to ${toLocationId}`,
        });
        showToast('Stock transfer posted successfully', 'success');
      } else if (actionType === 'INWARD_RECEIPT') {
        if (!toLocationId) {
          showToast('Destination warehouse location is required', 'error');
          setSubmitting(false);
          return;
        }

        const suppName = suppliersList.find((s) => String(s.value) === supplierId)?.label || supplierId;
        await submitDirectReceive({
          variant_id: variantId,
          location_id: toLocationId,
          supplier_id: supplierId,
          supplier_name: String(suppName),
          batch_code: batchCode || 'DEFAULT',
          quantity: Number(quantity),
          cost_price: Number(costPrice) || 0,
          po_number: poNumber,
          serial_numbers: parsedSerials,
          narration: narration || `Direct inward receipt from ${supplierId}`,
        });
        showToast('Direct inward receipt posted successfully', 'success');
      } else if (actionType === 'ADJUSTMENT') {
        if (!fromLocationId) {
          showToast('Warehouse location is required for adjustment', 'error');
          setSubmitting(false);
          return;
        }

        if (adjustmentDirection === 'GAIN') {
          await submitDirectReceive({
            variant_id: variantId,
            location_id: fromLocationId,
            supplier_id: 'SYSTEM_ADJUSTMENT',
            supplier_name: 'Cycle Count Gain',
            batch_code: batchCode || 'DEFAULT',
            quantity: Number(quantity),
            serial_numbers: parsedSerials,
            narration: narration || `Cycle count positive variance at ${fromLocationId}`,
          });
        } else {
          await apiClient.post('/inventory/damage/write-off', {
            variant_id: variantId,
            location_id: fromLocationId,
            batch_code: batchCode || 'DEFAULT',
            quantity: Number(quantity),
            reason: narration || 'Cycle count inventory write-off',
          });
        }
        showToast('Stock adjustment posted successfully', 'success');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to post stock voucher';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isOpen,
    onClose,
    locationsList,
    suppliersList,
    variantsList,
    actionType,
    submitting,
    variantId,
    fromLocationId,
    toLocationId,
    supplierId,
    batchCode,
    quantity,
    costPrice,
    poNumber,
    serialsText,
    narration,
    adjustmentDirection,
    serialCount: parsedSerials.length,
    onActionTypeChange: setActionType,
    onVariantIdChange: setVariantId,
    onFromLocationIdChange: setFromLocationId,
    onToLocationIdChange: setToLocationId,
    onSupplierIdChange: setSupplierId,
    onBatchCodeChange: setBatchCode,
    onQuantityChange: setQuantity,
    onCostPriceChange: setCostPrice,
    onPoNumberChange: setPoNumber,
    onSerialsTextChange: setSerialsText,
    onNarrationChange: setNarration,
    onAdjustmentDirectionChange: setAdjustmentDirection,
    onSubmit: handleSubmit,
  };
}
