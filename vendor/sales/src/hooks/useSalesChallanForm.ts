import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  apiClient,
  useToast,
  useFormKeyboardShortcuts,
  useFormDraft,
  getFormDraft,
  INDIAN_STATES_GST_OPTIONS,
  useDocumentSeries,
} from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { useSalesOrderLookup } from './useSalesOrderLookup';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { SalesChallanFormData, SalesChallanLine } from '../components/SalesChallanFormPage.types';
import { fetchSalesOrdersList } from './useSalesOrders';
import { fetchSalesChallanById } from './useSalesChallans';

const DEFAULT_FORM_DATA: SalesChallanFormData = {
  challan_number: '',
  company_id: '1',
  customer_id: '',
  customer_gstin: '',
  customer_pan: '',
  customer_reg_type: 'Regular',
  place_of_supply: '',
  billing_address: '',
  shipping_address: '',
  source_location_id: '',
  sales_order_id: '',
  challan_date: new Date().toISOString().split('T')[0],
  status: 'DRAFT',
  notes: '',
  lines: [
    {
      product_id: '',
      variant_id: '',
      product_name_snapshot: '',
      quantity: 1,
      uom: 'PCS',
      is_refillable: false,
      issued_container_qty: 0,
      returned_container_qty: 0,
    },
  ],
};

const formatAddressString = (addr: any) => {
  if (!addr) return '';
  return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country].filter(Boolean).join(', ');
};

export function useSalesChallanForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { fetchSalesOrder } = useSalesOrderLookup();
  const isEdit = !!id;
  const isView = isEdit && !window.location.pathname.includes('/edit') && !window.location.hash.includes('/edit');
  const documentSeries = useDocumentSeries({
    documentType: 'DELIVERY_CHALLAN',
    enabled: !isEdit && !isView,
  });

  const [formData, setFormData] = useState<SalesChallanFormData>(DEFAULT_FORM_DATA);
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [orgAddresses, setOrgAddresses] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [locations, setLocations] = useState<Array<{ label: string; value: string }>>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft<SalesChallanFormData>({
    formKey: 'sales-challan-new',
    formData,
    isEdit: isEdit || isView,
    onRestore: (restored) => {
      setFormData(restored);
      showToast('Draft restored successfully', 'info');
    },
  });

  useEffect(() => {
    if (!isEdit && !isView) {
      getFormDraft<SalesChallanFormData>('sales-challan-new')
        .then((saved) => {
          if (saved?.data && (saved.data.customer_id || saved.data.lines?.some((l) => l.variant_id || l.product_id))) {
            setFormData(saved.data);
          }
        })
        .catch(() => {});
    }
  }, [isEdit, isView]);

  const updateField = <K extends keyof SalesChallanFormData>(field: K, value: SalesChallanFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const loadOrgDetailsAndAddresses = async (orgId: string) => {
    if (!orgId) {
      setOrgAddresses([]);
      return;
    }
    try {
      const selectedOrg = organisations.find((o) => String(o.id) === String(orgId));
      const gst = (selectedOrg?.gstin || selectedOrg?.tax_number?.String || selectedOrg?.tax_number || selectedOrg?.statutory_info?.gst || '').trim();
      const panVal = (selectedOrg?.pan || selectedOrg?.registration_number?.String || selectedOrg?.registration_number || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
      const reg = selectedOrg?.reg_type || selectedOrg?.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
      const pos = gst.length >= 2 ? INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(gst.substring(0, 2)))?.label || '' : '';

      if (!isEdit) {
        setFormData((prev) => ({
          ...prev,
          customer_gstin: gst || prev.customer_gstin || '',
          customer_pan: panVal || prev.customer_pan || '',
          customer_reg_type: reg || prev.customer_reg_type || 'Regular',
          place_of_supply: pos || prev.place_of_supply || '',
        }));
      }

      const [addrRes, orgRes] = await Promise.allSettled([
        organisationService.getOrganisationAddresses(orgId),
        organisationService.getOrganisationById(orgId),
      ]);

      if (orgRes.status === 'fulfilled' && orgRes.value) {
        const fullOrg = orgRes.value as any;
        setOrganisations((prev) => (prev.some((o) => String(o.id) === String(fullOrg.id)) ? prev.map((o) => (String(o.id) === String(fullOrg.id) ? fullOrg : o)) : [...prev, fullOrg]));
        const freshGst = (fullOrg.gstin || fullOrg.tax_number?.String || fullOrg.tax_number || fullOrg.statutory_info?.gst || gst).trim();
        const freshPan = (fullOrg.pan || fullOrg.registration_number?.String || fullOrg.registration_number || (freshGst.length >= 12 ? freshGst.substring(2, 12) : '') || panVal).trim();
        const freshReg = fullOrg.reg_type || fullOrg.statutory_info?.registration_type || (freshGst ? 'Regular' : 'Unregistered');
        const freshPos = freshGst.length >= 2 ? INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(freshGst.substring(0, 2)))?.label || '' : '';
        setFormData((prev) => ({
          ...prev,
          customer_gstin: !isEdit || !prev.customer_gstin ? freshGst || prev.customer_gstin : prev.customer_gstin,
          customer_pan: !isEdit || !prev.customer_pan ? freshPan || prev.customer_pan : prev.customer_pan,
          customer_reg_type: !isEdit || !prev.customer_reg_type ? freshReg || prev.customer_reg_type : prev.customer_reg_type,
          place_of_supply: !isEdit || !prev.place_of_supply ? freshPos || prev.place_of_supply : prev.place_of_supply,
        }));
      }

      if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value)) {
        const addrs = addrRes.value;
        setOrgAddresses(addrs);
        if (!isEdit && addrs.length > 0) {
          const billing = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
          const shipping = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
          setFormData((prev) => ({
            ...prev,
            billing_address: prev.billing_address || (billing ? formatAddressString(billing) : ''),
            shipping_address: prev.shipping_address || (shipping ? formatAddressString(shipping) : ''),
          }));
        }
      } else {
        setOrgAddresses([]);
      }
    } catch (err) {
      console.error('Failed to load org details and addresses:', err);
      setOrgAddresses([]);
    }
  };

  useEffect(() => {
    if (formData.customer_id) void loadOrgDetailsAndAddresses(formData.customer_id);
    else setOrgAddresses([]);
  }, [formData.customer_id]);

  const handleSelectSalesOrder = async (orderId: string) => {
    updateField('sales_order_id', orderId);
    if (!orderId) return;
    try {
      const orderData = await fetchSalesOrder(orderId);
      if (orderData) {
        const order = orderData.order || orderData;
        const orderLines = orderData.lines || order.lines || [];
        const nextCustomer = order.customer_id ? String(order.customer_id) : formData.customer_id;
        let nextLines = formData.lines;
        if (Array.isArray(orderLines) && orderLines.length > 0) {
          nextLines = orderLines.map((l: any) => {
            const isRefillable = Boolean(l.is_refillable || l.container_variant_id || (l.container_qty && l.container_qty > 0));
            return {
              product_id: String(l.product_id || ''),
              variant_id: String(l.variant_id || ''),
              product_name_snapshot: l.product_name_snapshot || '',
              quantity: Number(l.quantity) || 1,
              uom: l.uom || 'PCS',
              is_refillable: isRefillable,
              container_variant_id: l.container_variant_id ? String(l.container_variant_id) : undefined,
              container_product_id: l.container_product_id ? String(l.container_product_id) : undefined,
              issued_container_qty: isRefillable ? Number(l.container_qty) || Number(l.quantity) || 0 : 0,
              returned_container_qty: 0,
            };
          });
        }
        setFormData((prev) => ({
          ...prev,
          customer_id: nextCustomer,
          sales_order_id: orderId,
          lines: nextLines,
          billing_address: order.billing_address || prev.billing_address,
          shipping_address: order.shipping_address || prev.shipping_address,
        }));
        showToast(`Loaded ${nextLines.length} product(s) from Sales Order #${order.order_number || order.id}`, 'success');
      }
    } catch (err) {
      console.error('Failed to autofill from sales order:', err);
    }
  };

  const handleAddLine = () => {
    setFormData((prev) => ({
      ...prev,
      lines: [...prev.lines, { product_id: '', variant_id: '', product_name_snapshot: '', quantity: 1, uom: 'PCS', is_refillable: false, issued_container_qty: 0, returned_container_qty: 0 }],
    }));
  };

  const handleRemoveLine = (index: number) => {
    setFormData((prev) => ({ ...prev, lines: prev.lines.filter((_, idx) => idx !== index) }));
  };

  const handleLineChange = (index: number, field: keyof SalesChallanLine, value: any) => {
    setFormData((prev) => {
      const nextLines = [...prev.lines];
      nextLines[index] = { ...nextLines[index], [field]: value };
      return { ...prev, lines: nextLines };
    });
  };

  const handleClearForm = () => {
    setFormData({ ...DEFAULT_FORM_DATA, challan_number: `CH-${Date.now().toString().slice(-6)}`, challan_date: new Date().toISOString().split('T')[0] });
    handleClearDraft();
    showToast('Form cleared', 'info');
  };

  const loadMetadata = async () => {
    try {
      const [orgRes, varRes, locRes, orderRes, settingsRes] = await Promise.all([
        organisationService.fetchOrganisations({ limit: 100 }).catch(() => null),
        fetchCatalogueVariants({ limit: 100 }).catch(() => null),
        fetchLocationsList({ limit: 1000 }).catch(() => null),
        fetchSalesOrdersList({ limit: 100 }).catch(() => null),
        apiClient.get('/sales/settings?company_id=1').catch(() => null),
      ]);
      if (Array.isArray(orgRes)) setOrganisations(orgRes);
      if (varRes?.data) setVariants(varRes.data);
      const locList = Array.isArray(locRes) ? locRes : (locRes as any)?.data || [];
      setLocations(locList.map((l: any) => ({ label: `${l.name} (${l.code || l.id})`, value: String(l.id) })));
      if (orderRes?.data) setSalesOrders(orderRes.data);
      if (!isEdit && !formData.source_location_id && settingsRes?.data?.data?.default_source_location_id) {
        setFormData((prev) => ({ ...prev, source_location_id: settingsRes.data.data.default_source_location_id }));
      }
    } catch (err) {
      console.error('Failed to load challan metadata:', err);
    }
  };

  const loadChallan = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = { data: await fetchSalesChallanById(id) };
      if (res.data?.data) {
        const d = res.data.data;
        const challan = d.challan || d;
        const rawLines = d.lines || challan.lines || [];
        let gstin = challan.customer_gstin || '';
        let pan = challan.customer_pan || '';
        let regType = challan.customer_reg_type || 'Regular';
        let pos = challan.place_of_supply || '';
        let bAddr = challan.billing_address || '';
        let sAddr = challan.shipping_address || '';
        try {
          const snap = typeof challan.customer_snapshot_json === 'string' ? JSON.parse(challan.customer_snapshot_json) : challan.customer_snapshot_json;
          if (snap) {
            if (snap.gstin) gstin = snap.gstin;
            if (snap.pan) pan = snap.pan;
            if (snap.reg_type) regType = snap.reg_type;
            if (snap.place_of_supply) pos = snap.place_of_supply;
          }
        } catch {}
        try {
          const bSnap = typeof challan.billing_address_snapshot_json === 'string' ? JSON.parse(challan.billing_address_snapshot_json) : challan.billing_address_snapshot_json;
          if (bSnap?.address) bAddr = bSnap.address;
        } catch {}
        try {
          const sSnap = typeof challan.shipping_address_snapshot_json === 'string' ? JSON.parse(challan.shipping_address_snapshot_json) : challan.shipping_address_snapshot_json;
          if (sSnap?.address) sAddr = sSnap.address;
        } catch {}

        setFormData({
          challan_number: challan.challan_number || '',
          company_id: challan.company_id || '1',
          customer_id: String(challan.customer_id || ''),
          customer_gstin: gstin,
          customer_pan: pan,
          customer_reg_type: regType,
          place_of_supply: pos,
          billing_address: bAddr,
          shipping_address: sAddr,
          source_location_id: challan.source_location_id ? String(challan.source_location_id) : '',
          sales_order_id: challan.sales_order_id ? String(challan.sales_order_id) : '',
          challan_date: challan.challan_date ? new Date(challan.challan_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          status: challan.status || 'DRAFT',
          notes: challan.notes || '',
          lines: rawLines.map((l: any) => ({
            id: l.id,
            product_id: String(l.product_id || ''),
            variant_id: String(l.variant_id || ''),
            product_name_snapshot: l.product_name_snapshot || '',
            quantity: Number(l.quantity) || 1,
            uom: l.uom || 'PCS',
            container_variant_id: l.container_variant_id ? String(l.container_variant_id) : undefined,
            container_product_id: l.container_product_id ? String(l.container_product_id) : undefined,
            issued_container_qty: Number(l.issued_container_qty) || 0,
            returned_container_qty: Number(l.returned_container_qty) || 0,
            is_refillable: Boolean(l.is_refillable),
          })),
        });
      }
    } catch (err) {
      console.error('Failed to fetch sales challan:', err);
      showToast('Failed to load sales challan', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void loadMetadata();
    if (isEdit) void loadChallan();
  }, [isEdit, loadChallan]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.customer_id) { showToast('Customer is required', 'error'); return; }
    if (formData.lines.length === 0) { showToast('Please add at least one line item', 'error'); return; }
    setSaving(true);
    try {
      const selectedOrg = organisations.find((o) => String(o.id) === String(formData.customer_id));
      const payload = {
        challan: {
          company_id: formData.company_id || '1',
          challan_number: formData.challan_number || '',
          series_id: documentSeries.selectedSeriesId || undefined,
          series_code: documentSeries.selectedSeriesCode || undefined,
          customer_id: formData.customer_id,
          customer_gstin: formData.customer_gstin || null,
          customer_pan: formData.customer_pan || null,
          customer_reg_type: formData.customer_reg_type || null,
          place_of_supply: formData.place_of_supply || null,
          billing_address: formData.billing_address || null,
          shipping_address: formData.shipping_address || null,
          customer_snapshot_json: { id: formData.customer_id, name: selectedOrg ? selectedOrg.name : '', gstin: formData.customer_gstin, pan: formData.customer_pan, reg_type: formData.customer_reg_type, place_of_supply: formData.place_of_supply },
          billing_address_snapshot_json: formData.billing_address ? { address: formData.billing_address } : undefined,
          shipping_address_snapshot_json: formData.shipping_address ? { address: formData.shipping_address } : undefined,
          source_location_id: formData.source_location_id || null,
          sales_order_id: formData.sales_order_id ? Number(formData.sales_order_id) : null,
          challan_date: new Date(formData.challan_date).toISOString(),
          status: formData.status,
          notes: formData.notes || null,
        },
        lines: formData.lines.map((line) => ({
          product_id: line.product_id || line.variant_id,
          variant_id: line.variant_id,
          quantity: Number(line.quantity),
          uom: line.uom || 'PCS',
          is_refillable: !!line.is_refillable,
          container_variant_id: line.container_variant_id || line.variant_id,
          issued_container_qty: Number(line.issued_container_qty) || 0,
          returned_container_qty: Number(line.returned_container_qty) || 0,
        })),
      };
      if (isEdit) {
        await apiClient.put(`/sales/saleschallans/${id}`, payload);
        showToast('Sales Challan updated successfully', 'success');
      } else {
        const res = await apiClient.post('/sales/saleschallans', payload);
        showToast('Sales Challan created successfully', 'success');
        handleClearDraft();
        navigate(`/sales-challans?highlightedId=${res.data?.data?.id || ''}`);
        return;
      }
      navigate('/sales-challans' + window.location.search);
    } catch (err: any) {
      console.error('Failed to save sales challan:', err);
      showToast(err?.response?.data?.message || err?.message || 'Failed to save sales challan', 'error');
    } finally {
      setSaving(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => { if (!isView && !saving && !loading) void handleSave(); },
  });

  return {
    isEdit,
    isView,
    id,
    formData,
    setFormData,
    updateField,
    organisations,
    orgAddresses,
    variants,
    locations,
    salesOrders,
    saving,
    loading,
    handleSave,
    handleClearForm,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleAddLine,
    handleRemoveLine,
    handleLineChange,
    handleSelectSalesOrder,
    documentSeries,
    onBack: () => navigate('/sales-challans' + window.location.search),
  };
}
