import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  VoucherLineItem,
  VoucherPartyOption,
  VoucherSummary,
  useToast,
} from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { createGRNRecord, upsertGRNItem } from './useGRNItems';

export function useGrnFastForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [selectedSupplier, setSelectedSupplier] = useState<VoucherPartyOption | null>(null);
  const [supplierOptions, setSupplierOptions] = useState<VoucherPartyOption[]>([]);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [voucherDate, setVoucherDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [grnNumber, setGrnNumber] = useState<string>('');

  const [sourceDocNumber, setSourceDocNumber] = useState<string>('');
  const [vehicleNumber, setVehicleNumber] = useState<string>('');
  const [transporterName, setTransporterName] = useState<string>('');
  const [challanNumber, setChallanNumber] = useState<string>('');
  const [challanDate, setChallanDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const [summary] = useState<VoucherSummary>({
    subtotal: 0,
    discount_total: 0,
    shipping_charges: 0,
    tax_breakup: { cgst: 0, sgst: 0, igst: 0 },
    tax_total: 0,
    round_off: 0,
    grand_total: 0,
  });

  useEffect(() => {
    let isMounted = true;
    const loadSuppliers = async () => {
      try {
        const raw = await organisationService
          .fetchOrganisations({ is_active: true, page: 1, limit: 1000 })
          .catch(async () => await organisationService.fetchVendors({ limit: 1000 }));

        if (isMounted && Array.isArray(raw)) {
          const mapped: VoucherPartyOption[] = raw.map((s: any) => ({
            value: String(s.id),
            label: s.name || s.display_name || s.company_name || `Supplier #${s.id}`,
            gstin: s.gstin || s.tax_id || s.tax_number,
            phone: s.phone || s.contact_number,
            state: s.state,
            state_code: s.state_code,
            meta: s,
          }));
          setSupplierOptions(mapped);
        }
      } catch (err) {
        console.error('Failed to load suppliers for fast GRN voucher:', err);
      }
    };
    loadSuppliers();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const poParam = params.get('po_id');
    if (poParam) {
      setSourceDocNumber(params.get('source_number') || `PO #${poParam}`);
    }
  }, [location.search]);

  const handleAddItem = useCallback((newItem: VoucherLineItem) => {
    setItems((prev) => [...prev, newItem]);
  }, []);

  const handleUpdateItem = useCallback((index: number, updatedItem: VoucherLineItem) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = updatedItem;
      return next;
    });
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleClearForm = useCallback(() => {
    setSelectedSupplier(null);
    setItems([]);
    setGrnNumber('');
    setSourceDocNumber('');
    setVehicleNumber('');
    setTransporterName('');
    setChallanNumber('');
    setRemarks('');
    setVoucherDate(new Date().toISOString().slice(0, 10));
    setChallanDate(new Date().toISOString().slice(0, 10));
  }, []);

  const handleSaveVoucher = async () => {
    if (!selectedSupplier) {
      showToast('Please select a Supplier (F2) before saving the GRN', 'warning');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one received item row before saving', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      const grnPayload: Record<string, unknown> = {
        source_mode: sourceDocNumber ? 'document' : 'supplier',
        supplier_id: Number(selectedSupplier.value),
        supplier_name: selectedSupplier.label,
        remarks: remarks.trim() || undefined,
        challan_number: challanNumber.trim() || undefined,
        challan_date: challanDate || undefined,
        transporter_name: transporterName.trim() || undefined,
        vehicle_number: vehicleNumber.trim() || undefined,
      };

      if (grnNumber.trim()) {
        grnPayload.grn_number = grnNumber.trim();
      }

      if (sourceDocNumber.trim()) {
        grnPayload.source_document = {
          entity_type: 'purchase_order',
          entity_id: sourceDocNumber.trim(),
          display_entity_id: sourceDocNumber.trim(),
        };
      }

      const createRes = await createGRNRecord(grnPayload);
      const grnId = createRes.data?.data?.id;
      if (!grnId) throw new Error('GRN created but no ID returned');

      for (const item of items) {
        try {
          await upsertGRNItem(grnId, {
            variant_id: String(item.variant_id),
            sku_code: item.sku_code || item.product_name,
            quantity: Number(item.quantity) || 1,
            qc_type: 'pass',
            comments: item.remarks || (item.batch_code ? `Batch: ${item.batch_code}` : null),
          });
        } catch (itemErr: any) {
          console.warn(`Failed to put item ${item.product_name} on GRN ${grnId}:`, itemErr);
        }
      }

      showToast(`GRN created successfully with ${items.length} item(s)!`, 'success');
      handleClearForm();

      const listSearch = location.search ? `${location.search}&highlightedId=${grnId}` : `?highlightedId=${grnId}`;
      navigate(`/inventory-grn${listSearch}`, { replace: true });
    } catch (err: any) {
      console.error('Failed to create GRN:', err);
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to save GRN';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreDraft = (draft: any) => {
    if (draft.selectedParty) setSelectedSupplier(draft.selectedParty);
    if (draft.voucherDate) setVoucherDate(draft.voucherDate);
    if (Array.isArray(draft.items)) setItems(draft.items);
    if (draft.moreDetails) {
      if (draft.moreDetails.sourceDocNumber) setSourceDocNumber(draft.moreDetails.sourceDocNumber);
      if (draft.moreDetails.vehicleNumber) setVehicleNumber(draft.moreDetails.vehicleNumber);
      if (draft.moreDetails.transporterName) setTransporterName(draft.moreDetails.transporterName);
      if (draft.moreDetails.challanNumber) setChallanNumber(draft.moreDetails.challanNumber);
      if (draft.moreDetails.challanDate) setChallanDate(draft.moreDetails.challanDate);
      if (draft.moreDetails.remarks) setRemarks(draft.moreDetails.remarks);
    }
  };

  const isDirty =
    items.length > 0 ||
    Boolean(selectedSupplier) ||
    Boolean(sourceDocNumber.trim()) ||
    Boolean(vehicleNumber.trim()) ||
    Boolean(transporterName.trim()) ||
    Boolean(challanNumber.trim()) ||
    Boolean(remarks.trim());

  const handleCancel = useCallback(() => {
    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      navigate('/inventory-grn');
    }
  }, [isDirty, navigate]);

  const confirmDiscard = useCallback(() => {
    setShowExitConfirm(false);
    navigate('/inventory-grn');
  }, [navigate]);

  return {
    selectedSupplier,
    setSelectedSupplier,
    supplierOptions,
    items,
    voucherDate,
    setVoucherDate,
    grnNumber,
    sourceDocNumber,
    setSourceDocNumber,
    vehicleNumber,
    setVehicleNumber,
    transporterName,
    setTransporterName,
    challanNumber,
    setChallanNumber,
    challanDate,
    setChallanDate,
    remarks,
    setRemarks,
    isSaving,
    isDirty,
    showExitConfirm,
    setShowExitConfirm,
    confirmDiscard,
    summary,
    handleAddItem,
    handleUpdateItem,
    handleRemoveItem,
    handleClearForm,
    handleSaveVoucher,
    handleRestoreDraft,
    onCancel: handleCancel,
  };
}
