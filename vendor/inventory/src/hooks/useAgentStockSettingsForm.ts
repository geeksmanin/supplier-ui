import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { SelectOption, useToast, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { AgentLocation, AgentStockSettings } from './useInventoryAgent';

export interface UseAgentStockSettingsFormProps {
  isOpen: boolean;
  onClose: () => void;
  locationsList: AgentLocation[];
  settings: AgentStockSettings | null;
  onSave: (settings: AgentStockSettings) => Promise<boolean>;
}

export function useAgentStockSettingsForm({
  isOpen,
  onClose,
  locationsList = [],
  settings,
  onSave,
}: UseAgentStockSettingsFormProps) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:agent-stock-settings', isOpen);
  useShortcutAction('modal.agent_stock_settings.close', () => onCloseRef.current(), {
    scope: 'modal:agent-stock-settings',
    defaultShortcut: 'escape',
    label: 'Close Stock Settings',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'agent-stock-settings' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'agent-stock-settings') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);

  const [branchCode, setBranchCodeState] = useState('');
  const [rootWarehouseId, setRootWarehouseId] = useState('');
  const [storageLocId, setStorageLocId] = useState('');
  const [gateLocId, setGateLocId] = useState('');
  const [qcLocId, setQcLocId] = useState('');
  const [reservedLocId, setReservedLocId] = useState('');
  const [damagedLocId, setDamagedLocId] = useState('');
  const [isPhotoMandatory, setIsPhotoMandatory] = useState(false);
  const [isBalancePhotoMandatory, setIsBalancePhotoMandatory] = useState(false);
  const [isReferenceMandatory, setIsReferenceMandatory] = useState(false);
  const [isNarrationMandatory, setIsNarrationMandatory] = useState(false);
  const [stockInRefPlaceholder, setStockInRefPlaceholder] = useState('');
  const [stockInNarrationPlaceholder, setStockInNarrationPlaceholder] = useState('');
  const [stockOutRefPlaceholder, setStockOutRefPlaceholder] = useState('');
  const [stockOutNarrationPlaceholder, setStockOutNarrationPlaceholder] = useState('');
  const [transferRefPlaceholder, setTransferRefPlaceholder] = useState('');
  const [transferNarrationPlaceholder, setTransferNarrationPlaceholder] = useState('');
  const [onlyDefaultLocationAllowed, setOnlyDefaultLocationAllowed] = useState(false);
  const [imageMaxSizeKB, setImageMaxSizeKB] = useState<number | string>(100);
  const [imageFormat, setImageFormat] = useState('webp');

  // Extract distinct branches from locations and settings
  const availableBranches = useMemo(() => {
    const branchSet = new Set<string>();
    if (settings?.branch_code) {
      branchSet.add(settings.branch_code.toUpperCase());
    }
    locationsList.forEach((l) => {
      if (l.business_code && l.business_code !== '*' && l.business_code.toUpperCase() !== 'ALL') {
        branchSet.add(l.business_code.toUpperCase());
      }
    });
    if (branchSet.size === 0) {
      branchSet.add('HQ');
      branchSet.add('HO');
      branchSet.add('REG');
    }
    return Array.from(branchSet);
  }, [locationsList, settings]);

  const branchOptions: SelectOption[] = availableBranches.map((b) => {
    let label = `🏢 Branch ${b}`;
    if (b === 'HQ') label = '🏢 Headquarters (HQ)';
    else if (b === 'HO') label = '🏢 Head Office Branch (HO)';
    else if (b === 'REG') label = '🏢 Regional Branch (REG)';
    return { value: b, label };
  });

  const rootWarehouses = useMemo(() => {
    return locationsList.filter(
      (l) =>
        l.code.toUpperCase().includes('WH') ||
        l.name.toUpperCase().includes('WAREHOUSE') ||
        l.name.toUpperCase().includes('FACILITY')
    );
  }, [locationsList]);

  const isSingleRoot = rootWarehouses.length <= 1;

  const autoSelectBranchLocations = useCallback((branch: string) => {
    const upper = branch.toUpperCase();
    const matchingRoot = locationsList.find(
      (l) =>
        (l.business_code?.toUpperCase() === upper || l.code.toUpperCase().includes(`BR-${upper}-WH`)) &&
        (l.code.toUpperCase().includes('WH') || l.name.toUpperCase().includes('WAREHOUSE'))
    );
    if (matchingRoot) {
      setRootWarehouseId(matchingRoot.id);
    }

    const findLoc = (preferredId?: string, keyword?: string) => {
      if (preferredId) return preferredId;
      if (!keyword) return '';
      const match = locationsList.find(
        (l) =>
          (l.business_code?.toUpperCase() === upper || l.code.toUpperCase().includes(`BR-${upper}`)) &&
          (l.code.toUpperCase().includes(keyword) || l.name.toUpperCase().includes(keyword))
      );
      if (match) return match.id;
      // Fallback across all locations
      const fallback = locationsList.find(
        (l) => l.code.toUpperCase().includes(keyword) || l.name.toUpperCase().includes(keyword)
      );
      return fallback ? fallback.id : '';
    };

    setStorageLocId(findLoc(undefined, 'STORAGE'));
    setGateLocId(findLoc(undefined, 'GATE'));
    setQcLocId(findLoc(undefined, 'QC'));
    setReservedLocId(findLoc(undefined, 'RESERVED'));
    setDamagedLocId(findLoc(undefined, 'DAMAGED'));
  }, [locationsList]);

  const setBranchCode = useCallback((newBranch: string) => {
    setBranchCodeState(newBranch);
    autoSelectBranchLocations(newBranch);
  }, [autoSelectBranchLocations]);

  useEffect(() => {
    if (isOpen) {
      const initialBranch = settings?.branch_code || (availableBranches.length > 0 ? availableBranches[0] : 'HQ');
      setBranchCodeState(initialBranch);

      const initialRoot =
        settings?.allowed_root_warehouse_ids?.[0] ||
        (rootWarehouses.length > 0 ? rootWarehouses[0].id : '');
      setRootWarehouseId(initialRoot);

      const findLoc = (preferredId?: string, keyword?: string) => {
        if (preferredId) return preferredId;
        if (!keyword) return '';
        const match = locationsList.find(
          (l) => l.code.toUpperCase().includes(keyword) || l.name.toUpperCase().includes(keyword)
        );
        return match ? match.id : '';
      };

      setStorageLocId(findLoc(settings?.default_storage_location_id, 'STORAGE'));
      setGateLocId(findLoc(settings?.default_gate_location_id, 'GATE'));
      setQcLocId(findLoc(settings?.default_qc_location_id, 'QC'));
      setReservedLocId(findLoc(settings?.default_reserved_location_id, 'RESERVED'));
      setDamagedLocId(findLoc(settings?.default_damaged_location_id, 'DAMAGED'));
      setIsPhotoMandatory(!!settings?.is_photo_mandatory);
      setIsBalancePhotoMandatory(!!settings?.is_balance_photo_mandatory);
      setIsReferenceMandatory(!!settings?.is_reference_mandatory);
      setIsNarrationMandatory(!!settings?.is_narration_mandatory);
      setStockInRefPlaceholder(settings?.stock_in_ref_placeholder || '');
      setStockInNarrationPlaceholder(settings?.stock_in_narration_placeholder || '');
      setStockOutRefPlaceholder(settings?.stock_out_ref_placeholder || '');
      setStockOutNarrationPlaceholder(settings?.stock_out_narration_placeholder || '');
      setTransferRefPlaceholder(settings?.transfer_ref_placeholder || '');
      setTransferNarrationPlaceholder(settings?.transfer_narration_placeholder || '');
      setOnlyDefaultLocationAllowed(!!settings?.only_default_location_allowed);
      setImageMaxSizeKB(settings?.image_max_size_kb !== undefined ? settings.image_max_size_kb : 100);
      setImageFormat(settings?.image_format || 'webp');
    }
  }, [isOpen, settings, locationsList, availableBranches, rootWarehouses]);

  const locationOptions: SelectOption[] = locationsList.map((l) => ({
    value: l.id,
    label: l.business_code ? `📍 ${l.name} (${l.business_code})` : `📍 ${l.name}`,
  }));

  const rootOptions: SelectOption[] = (rootWarehouses.length > 0 ? rootWarehouses : locationsList).map((l) => ({
    value: l.id,
    label: l.business_code ? `🏢 ${l.name} (${l.business_code})` : `🏢 ${l.name}`,
  }));

  const handleSaveSettings = useCallback(async () => {
    setSaving(true);
    try {
      const payload: AgentStockSettings = {
        branch_code: branchCode,
        allowed_root_warehouse_ids: rootWarehouseId ? [rootWarehouseId] : [],
        default_storage_location_id: storageLocId || undefined,
        default_gate_location_id: gateLocId || undefined,
        default_qc_location_id: qcLocId || undefined,
        default_reserved_location_id: reservedLocId || undefined,
        default_damaged_location_id: damagedLocId || undefined,
        is_photo_mandatory: isPhotoMandatory,
        is_balance_photo_mandatory: isBalancePhotoMandatory,
        is_reference_mandatory: isReferenceMandatory,
        is_narration_mandatory: isNarrationMandatory,
        stock_in_ref_placeholder: stockInRefPlaceholder || undefined,
        stock_in_narration_placeholder: stockInNarrationPlaceholder || undefined,
        stock_out_ref_placeholder: stockOutRefPlaceholder || undefined,
        stock_out_narration_placeholder: stockOutNarrationPlaceholder || undefined,
        transfer_ref_placeholder: transferRefPlaceholder || undefined,
        transfer_narration_placeholder: transferNarrationPlaceholder || undefined,
        only_default_location_allowed: onlyDefaultLocationAllowed,
        image_max_size_kb: Math.max(20, Math.min(2048, Number(imageMaxSizeKB) || 100)),
        image_format: imageFormat,
      };

      const ok = await onSave(payload);
      if (ok) {
        showToast('Agent Stock settings updated successfully', 'success');
        onClose();
      } else {
        showToast('Failed to save settings', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  }, [
    branchCode,
    rootWarehouseId,
    storageLocId,
    gateLocId,
    qcLocId,
    reservedLocId,
    damagedLocId,
    isPhotoMandatory,
    isBalancePhotoMandatory,
    isReferenceMandatory,
    isNarrationMandatory,
    stockInRefPlaceholder,
    stockInNarrationPlaceholder,
    stockOutRefPlaceholder,
    stockOutNarrationPlaceholder,
    transferRefPlaceholder,
    transferNarrationPlaceholder,
    onlyDefaultLocationAllowed,
    imageMaxSizeKB,
    imageFormat,
    onSave,
    onClose,
    showToast,
  ]);

  return {
    saving,
    branchCode,
    setBranchCode,
    branchOptions,
    rootWarehouseId,
    setRootWarehouseId,
    storageLocId,
    setStorageLocId,
    gateLocId,
    setGateLocId,
    qcLocId,
    setQcLocId,
    reservedLocId,
    setReservedLocId,
    damagedLocId,
    setDamagedLocId,
    isPhotoMandatory,
    setIsPhotoMandatory,
    isBalancePhotoMandatory,
    setIsBalancePhotoMandatory,
    isReferenceMandatory,
    setIsReferenceMandatory,
    isNarrationMandatory,
    setIsNarrationMandatory,
    stockInRefPlaceholder,
    setStockInRefPlaceholder,
    stockInNarrationPlaceholder,
    setStockInNarrationPlaceholder,
    stockOutRefPlaceholder,
    setStockOutRefPlaceholder,
    stockOutNarrationPlaceholder,
    setStockOutNarrationPlaceholder,
    transferRefPlaceholder,
    setTransferRefPlaceholder,
    transferNarrationPlaceholder,
    setTransferNarrationPlaceholder,
    onlyDefaultLocationAllowed,
    setOnlyDefaultLocationAllowed,
    imageMaxSizeKB,
    setImageMaxSizeKB,
    imageFormat,
    setImageFormat,
    rootWarehouses,
    isSingleRoot,
    rootOptions,
    locationOptions,
    handleSaveSettings,
  };
}
