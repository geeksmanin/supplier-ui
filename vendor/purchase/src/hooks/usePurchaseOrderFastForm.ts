import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { QuickVariantCreateModal } from '@geeksman/catalogue';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  apiClient,
  VoucherLineItem,
  VoucherPartyOption,
  computeVoucherSummary,
  useToast,
  useDocumentSeries,
} from '@geeksman/core-ui';
import { useOrganisations, Organisation } from '@geeksman/contacts';
import { usePurchaseOrders, buildCreatePurchaseOrderPayload } from './usePurchaseOrders';
import {
  ENTITY_TYPE_PURCHASE_ORDER,
  bindDraftAttachments,
  createDraftToken,
  syncDraftAttachmentUrls,
} from '../utils/entityAttachments';
import { withListRefreshSearch } from '../utils/listNavigation';

export function usePurchaseOrderFastForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { createOrder } = usePurchaseOrders();

  const [selectedSupplier, setSelectedSupplier] = useState<VoucherPartyOption | null>(null);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [orderDate, setOrderDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [expectedReceiptDate, setExpectedReceiptDate] = useState<string>('');
  const [poNumber, setPoNumber] = useState<string>('');
  const documentSeries = useDocumentSeries({ documentType: 'PURCHASE_ORDER' });
  const [notes, setNotes] = useState<string>('');
  const [warehouseId, setWarehouseId] = useState<string>('');
  const [warehouses, setWarehouses] = useState<{ id: string; name: string }[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/locations?limit=100')
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        setWarehouses(
          rows
            .map((loc: any) => ({
              id: String(loc.id || loc.code || ''),
              name: String(loc.name || loc.code || loc.id || ''),
            }))
            .filter((loc: { id: string }) => loc.id !== '')
        );
      })
      .catch(() => {
        if (!cancelled) setWarehouses([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [documentDiscountAmount, setDocumentDiscountAmount] = useState<number>(0);
  const [documentDiscountPercent, setDocumentDiscountPercent] = useState<number>(0);
  const [shippingCharges, setShippingCharges] = useState<number>(0);
  const [otherCharges, setOtherCharges] = useState<number>(0);
  const [isRoundOffEnabled, setIsRoundOffEnabled] = useState<boolean>(true);

  const [draftToken] = useState<string>(() => createDraftToken());
  const [draftAttachments, setDraftAttachments] = useState<any[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);

  const computedSummary = useMemo(() => {
    return computeVoucherSummary({
      items,
      party: selectedSupplier,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
      isRoundOffEnabled,
    });
  }, [items, selectedSupplier, documentDiscountAmount, documentDiscountPercent, shippingCharges, otherCharges, isRoundOffEnabled]);

  const handleAttachmentChange = async (urls: string[]) => {
    setAttachmentUrls(urls);
    try {
      setSyncingAttachments(true);
      const updated = await syncDraftAttachmentUrls(draftToken, draftAttachments, urls);
      setDraftAttachments(updated);
    } catch (err) {
      console.error('Attachment sync error:', err);
    } finally {
      setSyncingAttachments(false);
    }
  };

  const handleAddItem = useCallback((item: VoucherLineItem) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const handleUpdateItem = useCallback((index: number, updated: VoucherLineItem) => {
    setItems((prev) => prev.map((it, idx) => (idx === index ? updated : it)));
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleSave = async () => {
    if (!selectedSupplier) {
      showToast('Please select a Supplier / Vendor (Press F2)', 'warning');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least 1 item using Product Search [F4]', 'warning');
      return;
    }

    try {
      setIsSaving(true);
      const payload = buildCreatePurchaseOrderPayload({
        supplierId: selectedSupplier.value,
        supplierName: selectedSupplier.label,
        poNumber,
        seriesId: documentSeries.selectedSeriesId,
        seriesCode: documentSeries.selectedSeriesCode,
        orderDate,
        expectedReceiptDate,
        warehouseId,
        notes,
        subtotal: computedSummary.subtotal,
        discountAmount: computedSummary.discount_total,
        taxAmount: computedSummary.tax_total,
        shippingAmount: shippingCharges,
        otherCharges,
        roundingAmount: computedSummary.round_off,
        totalAmount: computedSummary.grand_total,
        items,
      });

      const created = await createOrder(payload);
      const savedId = created?.id || 'new';

      if (savedId && savedId !== 'new' && attachmentUrls.length > 0) {
        try {
          await bindDraftAttachments(draftToken, ENTITY_TYPE_PURCHASE_ORDER, String(savedId));
        } catch (bindErr: any) {
          console.warn('Attachments linking warning:', bindErr);
        }
      }

      showToast('Purchase Order created successfully!', 'success');
      navigate('/purchase-orders' + withListRefreshSearch(location.search, { highlightedId: String(savedId) }));
    } catch (err: any) {
      console.error('Failed to create purchase order:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearForm = () => {
    setSelectedSupplier(null);
    setItems([]);
    setDocumentDiscountAmount(0);
    setDocumentDiscountPercent(0);
    setShippingCharges(0);
    setOtherCharges(0);
    setNotes('');
    setExpectedReceiptDate('');
  };

  const moreDetailsCount = (expectedReceiptDate ? 1 : 0) + (notes ? 1 : 0) + (attachmentUrls.length > 0 ? 1 : 0);

  const { searchOrganisations } = useOrganisations({
    baseFilter: { organisationType: 'supplier', status: 'ACTIVE' },
    autoFetch: false,
  });

  const handleSearchSuppliers = useCallback(async (query: string): Promise<VoucherPartyOption[]> => {
    const orgs = await searchOrganisations(query);
    return orgs.map((o: Organisation) => ({
      value: String(o.id),
      label: o.name || o.display_name || `Supplier #${o.id}`,
      gstin: o.gstin || o.tax_number,
      phone: o.phone || o.primary_contact_phone,
      state: o.state || o.billing_address?.state,
      state_code: o.state_code,
      meta: o,
    }));
  }, [searchOrganisations]);

  const partyConfig = useMemo(() => ({
    label: 'Supplier / Vendor',
    placeholder: 'Search supplier by name, GSTIN [F2]...',
    onSearch: handleSearchSuppliers,
  }), [handleSearchSuppliers]);

  const catalogConfig = useMemo(() => ({
    searchEndpoint: '/catalogue/variants',
    searchParams: { is_active: true, limit: 40 },
    placeholder: 'Scan barcode or search purchasable items [F4]...',
    productsFirst: typeof window !== 'undefined' && localStorage.getItem('purchase_voucher_search_products_first') === 'true',
    renderCreateVariant: (props: { isOpen: boolean; product: any; onClose: () => void; onVariantCreated: (variant: any) => void }) =>
      React.createElement(QuickVariantCreateModal, {
        key: props.product?.id || props.product?.product_id || 'quick-variant',
        isOpen: props.isOpen,
        product: props.product,
        onClose: props.onClose,
        onSuccess: props.onVariantCreated,
      }),
  }), []);

  const isDirty = useMemo(
    () =>
      items.length > 0 ||
      Boolean(selectedSupplier) ||
      Boolean(poNumber.trim()) ||
      Boolean(notes.trim()) ||
      documentDiscountAmount > 0 ||
      documentDiscountPercent > 0 ||
      shippingCharges > 0 ||
      otherCharges > 0,
    [
      items.length,
      selectedSupplier,
      poNumber,
      notes,
      documentDiscountAmount,
      documentDiscountPercent,
      shippingCharges,
      otherCharges,
    ]
  );

  const handleCancel = useCallback(() => {
    navigate('/purchase-orders');
  }, [navigate]);

  return {
    selectedSupplier,
    setSelectedSupplier,
    items,
    setItems,
    orderDate,
    setOrderDate,
    expectedReceiptDate,
    setExpectedReceiptDate,
    poNumber,
    setPoNumber,
    documentSeries,
    notes,
    setNotes,
    warehouseId,
    setWarehouseId,
    warehouses,
    isSaving,
    documentDiscountAmount,
    setDocumentDiscountAmount,
    documentDiscountPercent,
    setDocumentDiscountPercent,
    shippingCharges,
    setShippingCharges,
    otherCharges,
    setOtherCharges,
    isRoundOffEnabled,
    setIsRoundOffEnabled,
    attachmentUrls,
    setAttachmentUrls,
    syncingAttachments,
    computedSummary,
    handleAttachmentChange,
    handleAddItem,
    handleUpdateItem,
    handleRemoveItem,
    handleSave,
    handleClearForm,
    moreDetailsCount,
    partyConfig,
    catalogConfig,
    isDirty,
    onCancel: handleCancel,
  };
}
