import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  apiClient,
  useToast,
  useMediaQuery,
  useFormKeyboardShortcuts,
  useFormDraft,
  INDIAN_STATES_GST_OPTIONS
} from '@geeksman/core-ui';
import { QuotationFormPageDesktop } from './QuotationFormPage.desktop';
import { QuotationFormPageMobile } from './QuotationFormPage.mobile';
import { ConvertQuotationModal } from './ConvertQuotationModal';
import { isQuotationConvertible } from '../utils/quotationStatus';

export interface QuotationLineItem {
  id?: number;
  product_id: string;
  variant_id: string;
  product_name?: string;
  sku?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  image_url?: string;
  product_snapshot_json?: any;
}

export const QuotationFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;
  const isView = isEdit && !window.location.pathname.includes('/edit') && !window.location.hash.includes('/edit');

  // Metadata dropdowns
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [orgAddresses, setOrgAddresses] = useState<any[]>([]);

  // Form states
  const [autoGenerateQuotationNumber, setAutoGenerateQuotationNumber] = useState(!isEdit);
  const [quotationNumber, setQuotationNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerPan, setCustomerPan] = useState('');
  const [customerRegType, setCustomerRegType] = useState('Regular');
  const [customerNameSnapshot, setCustomerNameSnapshot] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [status, setStatus] = useState('NEW');
  const [version, setVersion] = useState(1);
  const [quotationDate, setQuotationDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [discountAmount, setDiscountAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');

  const [lines, setLines] = useState<QuotationLineItem[]>([
    {
      product_id: '',
      variant_id: '',
      product_name: '',
      sku: '',
      quantity: 1,
      unit_price: 0,
      line_total: 0
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Form draft handling via IndexedDB
  const currentFormState = useMemo(() => ({
    autoGenerateQuotationNumber,
    quotationNumber,
    customerId,
    customerGstin,
    customerPan,
    customerRegType,
    placeOfSupply,
    status,
    quotationDate,
    expiryDate,
    discountAmount,
    taxAmount,
    billingAddress,
    shippingAddress,
    notes,
    terms,
    lines
  }), [
    autoGenerateQuotationNumber,
    quotationNumber,
    customerId,
    customerGstin,
    customerPan,
    customerRegType,
    placeOfSupply,
    status,
    quotationDate,
    expiryDate,
    discountAmount,
    taxAmount,
    billingAddress,
    shippingAddress,
    notes,
    terms,
    lines
  ]);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'sales-quotation-new',
    formData: currentFormState,
    isEdit: isEdit || isView,
    onRestore: (data) => {
      if (data.autoGenerateQuotationNumber !== undefined) setAutoGenerateQuotationNumber(data.autoGenerateQuotationNumber);
      if (data.quotationNumber) setQuotationNumber(data.quotationNumber);
      if (data.customerId) setCustomerId(data.customerId);
      if (data.customerGstin !== undefined) setCustomerGstin(data.customerGstin);
      if (data.customerPan !== undefined) setCustomerPan(data.customerPan);
      if (data.customerRegType !== undefined) setCustomerRegType(data.customerRegType);
      if (data.placeOfSupply !== undefined) setPlaceOfSupply(data.placeOfSupply);
      if (data.status) setStatus(data.status);
      if (data.quotationDate) setQuotationDate(data.quotationDate);
      if (data.expiryDate) setExpiryDate(data.expiryDate);
      if (data.discountAmount !== undefined) setDiscountAmount(Number(data.discountAmount));
      if (data.taxAmount !== undefined) setTaxAmount(Number(data.taxAmount));
      if (data.billingAddress) setBillingAddress(data.billingAddress);
      if (data.shippingAddress) setShippingAddress(data.shippingAddress);
      if (data.notes) setNotes(data.notes);
      if (data.terms) setTerms(data.terms);
      if (Array.isArray(data.lines) && data.lines.length > 0) setLines(data.lines);
      showToast('Restored unsaved draft successfully', 'info');
    }
  });

  // Load customer organisations
  useEffect(() => {
    const loadOrganisations = async () => {
      try {
        const res = await apiClient.get('/contacts/organisations', { params: { page: 1, limit: 1000 } });
        if (res.data?.data && Array.isArray(res.data.data)) {
          setOrganisations(prev => {
            const map = new Map<string, any>();
            prev.forEach(o => {
              if (o && o.id) map.set(String(o.id), o);
            });
            res.data.data.forEach((o: any) => {
              if (o && o.id) map.set(String(o.id), o);
            });
            return Array.from(map.values());
          });
        }
      } catch (err) {
        console.error('Failed to load organisations', err);
      }
    };
    loadOrganisations();
  }, []);

  // Load product variants
  useEffect(() => {
    const loadVariants = async () => {
      try {
        const res = await apiClient.get('/catalogue/variants', { params: { limit: 200 } });
        if (res.data?.data) setVariants(res.data.data);
      } catch (err) {
        console.error('Failed to load variants', err);
      }
    };
    loadVariants();
  }, []);

  const formatAddressString = (addr: any) => {
    if (!addr) return '';
    return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country]
      .filter(Boolean)
      .join(', ');
  };

  const loadOrgDetailsAndAddresses = async (orgId: string) => {
    try {
      const selectedOrg = organisations.find(o => String(o.id) === String(orgId));
      let gst = (selectedOrg?.gstin || selectedOrg?.tax_number?.String || selectedOrg?.tax_number || selectedOrg?.statutory_info?.gst || selectedOrg?.statutory_info?.gstin || '').trim();
      let panVal = (selectedOrg?.pan || selectedOrg?.registration_number?.String || selectedOrg?.registration_number || selectedOrg?.statutory_info?.pan || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
      let reg = selectedOrg?.reg_type || selectedOrg?.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
      let pos = '';
      if (gst.length >= 2) {
        const stateCode = gst.substring(0, 2);
        const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
        if (matched) pos = matched;
      }

      if (!isEdit) {
        if (gst) setCustomerGstin(gst);
        if (panVal) setCustomerPan(panVal);
        if (reg) setCustomerRegType(reg);
        if (pos) setPlaceOfSupply(pos);
      }

      const [addrRes, orgRes] = await Promise.allSettled([
        apiClient.get(`/contacts/organisations/${orgId}/addresses`),
        apiClient.get(`/contacts/organisations/${orgId}`),
      ]);

      if (orgRes.status === 'fulfilled' && orgRes.value.data?.data) {
        const fullOrg = orgRes.value.data.data;
        setOrganisations(prev => {
          if (!prev.some(o => String(o.id) === String(fullOrg.id))) {
            return [...prev, fullOrg];
          }
          return prev.map(o => String(o.id) === String(fullOrg.id) ? fullOrg : o);
        });
        const freshGst = (fullOrg.gstin || fullOrg.tax_number?.String || fullOrg.tax_number || fullOrg.statutory_info?.gst || fullOrg.statutory_info?.gstin || gst).trim();
        const freshPan = (fullOrg.pan || fullOrg.registration_number?.String || fullOrg.registration_number || fullOrg.statutory_info?.pan || (freshGst.length >= 12 ? freshGst.substring(2, 12) : '') || panVal).trim();
        const freshReg = fullOrg.reg_type || fullOrg.statutory_info?.registration_type || (freshGst ? 'Regular' : 'Unregistered');
        if (!isEdit || !customerGstin) {
          if (freshGst) setCustomerGstin(freshGst);
        }
        if (!isEdit || !customerPan) {
          if (freshPan) setCustomerPan(freshPan);
        }
        if (!isEdit || !customerRegType) {
          if (freshReg) setCustomerRegType(freshReg);
        }
        if (freshGst.length >= 2 && (!isEdit || !placeOfSupply)) {
          const stateCode = freshGst.substring(0, 2);
          const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
          if (matched) setPlaceOfSupply(matched);
        }
      }

      if (addrRes.status === 'fulfilled' && addrRes.value.data?.data) {
        const addrs = addrRes.value.data.data;
        setOrgAddresses(addrs);
        if (Array.isArray(addrs) && addrs.length > 0) {
          const billing = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
          const shipping = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
          setBillingAddress(prev => prev || (billing ? formatAddressString(billing) : ''));
          setShippingAddress(prev => prev || (shipping ? formatAddressString(shipping) : ''));
        }
      } else {
        setOrgAddresses([]);
      }
    } catch (err) {
      console.error(err);
      setOrgAddresses([]);
    }
  };

  useEffect(() => {
    if (customerId) {
      loadOrgDetailsAndAddresses(customerId);
    } else {
      setOrgAddresses([]);
    }
  }, [customerId]);

  // Fetch quotation details in edit/view mode
  useEffect(() => {
    if (!id) return;
    const fetchQuotation = async () => {
      setLoading(true);
      try {
        let quotationData: any = null;
        let linesData: any[] = [];
        try {
          const res = await apiClient.get(`/sales/quotations/${id}`);
          quotationData = res.data?.data?.quotation || res.data?.data;
          linesData = res.data?.data?.lines || [];
        } catch (e: any) {
          try {
            const searchRes = await apiClient.get('/sales/quotations', { params: { search: id, limit: 1 } });
            const found = searchRes.data?.data?.[0];
            if (found && found.id) {
              const res = await apiClient.get(`/sales/quotations/${found.id}`);
              quotationData = res.data?.data?.quotation || res.data?.data;
              linesData = res.data?.data?.lines || [];
            }
          } catch (e2) {
            // Check if it's an enquiry reference
            try {
              const enqRes = await apiClient.get(`/sales/enquiries/${id}`);
              const enq = enqRes.data?.data?.enquiry || enqRes.data?.data;
              const enqLines = enqRes.data?.data?.lines || [];
              if (enq) {
                setCustomerId(String(enq.customer_id || ''));
                if (enq.remarks) setNotes(enq.remarks);
                if (Array.isArray(enqLines) && enqLines.length > 0) {
                  setLines(enqLines.map((l: any) => {
                    const snap = l.product_snapshot_json && typeof l.product_snapshot_json === 'object'
                      ? l.product_snapshot_json
                      : typeof l.product_snapshot_json === 'string'
                        ? (() => { try { return JSON.parse(l.product_snapshot_json); } catch { return {}; } })()
                        : {};
                    const img = l.image_url || snap.image_path || (Array.isArray(snap.image_paths) && snap.image_paths[0]) || '';
                    return {
                      product_id: String(l.product_id || ''),
                      variant_id: String(l.variant_id || l.product_id || ''),
                      product_name: l.product_name_snapshot || l.product_name || snap.name || '',
                      sku: l.sku || snap.sku_code || '',
                      quantity: Number(l.quantity) || 1,
                      unit_price: 0,
                      line_total: 0,
                      image_url: img,
                      product_snapshot_json: snap,
                    };
                  }));
                }
                showToast(`Loaded enquiry #${id} into new quotation`, 'info');
                return;
              }
            } catch (e3) {
              throw e;
            }
          }
        }

        if (quotationData) {
          setAutoGenerateQuotationNumber(false);
          setQuotationNumber(quotationData.quotation_number || '');
          setCustomerId(String(quotationData.customer_id || ''));
          setStatus(quotationData.status || 'DRAFT');
          setVersion(quotationData.version || 1);
          if (quotationData.quotation_date) {
            setQuotationDate(new Date(quotationData.quotation_date).toISOString().split('T')[0]);
          }
          if (quotationData.expiry_date) {
            setExpiryDate(new Date(quotationData.expiry_date).toISOString().split('T')[0]);
          }
          setDiscountAmount(Number(quotationData.discount_amount) || 0);
          setTaxAmount(Number(quotationData.tax_amount) || 0);
          if (quotationData.notes) setNotes(quotationData.notes);
          if (quotationData.terms) setTerms(quotationData.terms);

          // Parse customer snapshot
          if (quotationData.customer_snapshot_json) {
            try {
              const snap = typeof quotationData.customer_snapshot_json === 'string'
                ? JSON.parse(quotationData.customer_snapshot_json)
                : quotationData.customer_snapshot_json;
              if (snap) {
                if (snap.gstin) setCustomerGstin(snap.gstin);
                if (snap.pan) setCustomerPan(snap.pan);
                if (snap.reg_type) setCustomerRegType(snap.reg_type);
                if (snap.place_of_supply) setPlaceOfSupply(snap.place_of_supply);
              }
            } catch (e) {
              console.warn('Failed to parse customer_snapshot_json', e);
            }
          }

          // Pre-seed customer organisation and snapshot name
          const snapshotName = quotationData.customer_name_snapshot || quotationData.Customer?.name || quotationData.customer_name || '';
          if (snapshotName) {
            setCustomerNameSnapshot(snapshotName);
          }
          if (quotationData.customer_id) {
            setOrganisations(prev => {
              if (!prev.some(o => String(o.id) === String(quotationData.customer_id))) {
                return [...prev, {
                  id: quotationData.customer_id,
                  name: snapshotName || `Customer #${quotationData.customer_id}`,
                  code: quotationData.customer_id
                }];
              }
              return prev.map(o => String(o.id) === String(quotationData.customer_id) && snapshotName ? { ...o, name: snapshotName } : o);
            });
          }

          // Asynchronously pre-fetch customer organisation details and addresses
          if (quotationData.customer_id) {
            apiClient.get(`/contacts/organisations/${quotationData.customer_id}`)
              .then(cRes => {
                const org = cRes.data?.data;
                if (org) {
                  if (org.name) setCustomerNameSnapshot(org.name);
                  setOrganisations(prev => {
                    if (!prev.some(o => String(o.id) === String(org.id))) {
                      return [...prev, org];
                    }
                    return prev.map(o => String(o.id) === String(org.id) ? org : o);
                  });
                  const gst = (org.gstin || org.tax_number?.String || org.tax_number || org.statutory_info?.gst || org.statutory_info?.gstin || '').trim();
                  const pan = (org.pan || org.registration_number?.String || org.registration_number || org.statutory_info?.pan || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
                  const reg = org.reg_type || org.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
                  setCustomerGstin(prev => prev || gst);
                  setCustomerPan(prev => prev || pan);
                  setCustomerRegType(prev => prev || reg);
                  if (gst.length >= 2) {
                    const stateCode = gst.substring(0, 2);
                    const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
                    if (matched) setPlaceOfSupply(prev => prev || matched);
                  }
                }
              })
              .catch(err => console.error('Failed to pre-fetch customer organisation for quotation', err));
          }

          // Parse address snapshots
          if (quotationData.billing_address_snapshot_json) {
            try {
              const bSnap = typeof quotationData.billing_address_snapshot_json === 'string'
                ? JSON.parse(quotationData.billing_address_snapshot_json)
                : quotationData.billing_address_snapshot_json;
              if (bSnap?.address) setBillingAddress(bSnap.address);
              else if (typeof bSnap === 'string') setBillingAddress(bSnap);
            } catch (e) {
              setBillingAddress(String(quotationData.billing_address_snapshot_json));
            }
          }
          if (quotationData.shipping_address_snapshot_json) {
            try {
              const sSnap = typeof quotationData.shipping_address_snapshot_json === 'string'
                ? JSON.parse(quotationData.shipping_address_snapshot_json)
                : quotationData.shipping_address_snapshot_json;
              if (sSnap?.address) setShippingAddress(sSnap.address);
              else if (typeof sSnap === 'string') setShippingAddress(sSnap);
            } catch (e) {
              setShippingAddress(String(quotationData.shipping_address_snapshot_json));
            }
          }

          if (Array.isArray(linesData) && linesData.length > 0) {
            const mappedLines = linesData.map((l: any) => {
              const snap = l.product_snapshot_json && typeof l.product_snapshot_json === 'object'
                ? l.product_snapshot_json
                : typeof l.product_snapshot_json === 'string'
                  ? (() => { try { return JSON.parse(l.product_snapshot_json); } catch { return {}; } })()
                  : {};
              const img = l.image_url || snap.image_path || (Array.isArray(snap.image_paths) && snap.image_paths[0]) || '';
              return {
                id: l.id,
                product_id: String(l.product_id || ''),
                variant_id: String(l.variant_id || l.product_id || ''),
                product_name: l.product_name_snapshot || snap.name || l.product_name || '',
                sku: l.sku || snap.sku_code || '',
                quantity: Number(l.quantity) || 1,
                unit_price: Number(l.unit_price) || 0,
                line_total: Number(l.line_total) || 0,
                image_url: img,
                product_snapshot_json: snap,
              };
            });
            setLines(mappedLines);

            // Preload variant master info for lines
            const uniqueVariantIds = Array.from(new Set(mappedLines.map((l: any) => l.variant_id).filter(Boolean)));
            if (uniqueVariantIds.length > 0) {
              Promise.all(uniqueVariantIds.map(vid => apiClient.get(`/catalogue/variants/${vid}`).catch(() => null)))
                .then(varResps => {
                  const loadedVars = varResps.map(r => r?.data?.data).filter(Boolean);
                  setVariants(prev => {
                    const next = [...prev];
                    loadedVars.forEach(v => {
                      if (!next.some(x => String(x.id) === String(v.id))) {
                        next.push(v);
                      }
                    });
                    return next;
                  });

                  // Populate image_url on lines if it was missing
                  setLines(prevLines => prevLines.map(ln => {
                    if (!ln.image_url && ln.variant_id) {
                      const matchedVar = loadedVars.find(v => String(v.id) === String(ln.variant_id));
                      const vImg = (matchedVar?.image_paths && Array.isArray(matchedVar.image_paths) && matchedVar.image_paths[0]) || matchedVar?.image_path || matchedVar?.image_url || '';
                      if (vImg) return { ...ln, image_url: vImg };
                    }
                    return ln;
                  }));
                })
                .catch(err => console.error('Failed to load variants details for quotation lines', err));
            }

            // Seed variants state from line snapshots so names immediately display
            mappedLines.forEach(ml => {
              if (ml.variant_id && ml.product_name) {
                setVariants(prev => {
                  if (!prev.some(x => String(x.id) === String(ml.variant_id))) {
                    return [...prev, {
                      id: ml.variant_id,
                      name: ml.product_name,
                      sku_code: ml.sku
                    }];
                  }
                  return prev;
                });
              }
            });
          }
        }
      } catch (err) {
        showToast('Failed to load quotation details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchQuotation();
  }, [id]);

  // Calculations
  const calculatedSubtotal = useMemo(() => {
    return lines.reduce((acc, line) => acc + (Number(line.quantity) * Number(line.unit_price)), 0);
  }, [lines]);

  const calculatedGrandTotal = useMemo(() => {
    return Math.max(0, calculatedSubtotal - Number(discountAmount) + Number(taxAmount));
  }, [calculatedSubtotal, discountAmount, taxAmount]);

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard all unsaved changes?')) {
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/sales-quotations?${currentParams.toString()}`);
  };

  const handleSave = async () => {
    if (!customerId) {
      showToast('Please select a customer organisation', 'error');
      return;
    }
    if (lines.length === 0 || !lines.some(l => l.variant_id || l.product_id)) {
      showToast('Please add at least one line item with a selected product', 'error');
      return;
    }
    if (!autoGenerateQuotationNumber && !quotationNumber.trim() && !isEdit) {
      showToast('Please enter a quotation number or select auto-generate', 'error');
      return;
    }

    setLoading(true);
    try {
      const selectedOrg = organisations.find(o => String(o.id) === customerId);
      const subtotal = calculatedSubtotal;
      const total = calculatedGrandTotal;

      const qNum = autoGenerateQuotationNumber
        ? `QT-${Date.now().toString().slice(-6)}`
        : quotationNumber.trim();

      const payload = {
        quotation: {
          quotation_number: qNum,
          company_id: '1',
          customer_id: String(customerId),
          customer_name_snapshot: selectedOrg ? selectedOrg.name : '',
          customer_snapshot_json: {
            id: customerId,
            name: selectedOrg ? selectedOrg.name : '',
            gstin: customerGstin,
            pan: customerPan,
            reg_type: customerRegType,
            place_of_supply: placeOfSupply
          },
          billing_address_snapshot_json: billingAddress ? { address: billingAddress } : undefined,
          shipping_address_snapshot_json: shippingAddress ? { address: shippingAddress } : undefined,
          quotation_date: quotationDate ? new Date(quotationDate).toISOString() : new Date().toISOString(),
          expiry_date: expiryDate ? new Date(expiryDate).toISOString() : new Date().toISOString(),
          status: status,
          subtotal: subtotal,
          discount_amount: Number(discountAmount) || 0,
          tax_amount: Number(taxAmount) || 0,
          total_amount: total,
          notes: notes,
          terms: terms,
          owner_id: selectedOrg ? String(selectedOrg.id) : undefined,
          owner_type: 'sales'
        },
        lines: lines.map(l => {
          const selectedVar = variants.find(v => String(v.id) === String(l.variant_id));
          return {
            product_id: l.product_id || l.variant_id,
            variant_id: l.variant_id,
            product_name_snapshot: l.product_name || selectedVar?.name || '',
            sku: l.sku || selectedVar?.sku_code || undefined,
            hsn_code_snapshot: selectedVar?.hsn || undefined,
            quantity: Number(l.quantity) || 1,
            unit_price: Number(l.unit_price) || 0,
            line_total: Number(l.quantity) * Number(l.unit_price)
          };
        })
      };

      let savedId = id;
      if (isEdit) {
        await apiClient.put(`/sales/quotations/${id}`, payload);
        showToast('Quotation updated successfully', 'success');
      } else {
        const res = await apiClient.post('/sales/quotations', payload);
        savedId = res.data?.data?.id || res.data?.data?.quotation?.id || 'new';
        showToast('Quotation created successfully', 'success');
      }

      setIsDirty(false);
      handleClearDraft();
      const currentParams = new URLSearchParams(window.location.search);
      if (savedId) currentParams.set('highlightedId', String(savedId));
      navigate(`/sales-quotations?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save quotation', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Keyboard shortcuts (Ctrl+S / Cmd+S to save, Escape to cancel)
  useFormKeyboardShortcuts({
    onSave: handleSave,
    onCancel: handleCancel
  });

  const handleAddRow = () => {
    setLines(prev => [
      ...prev,
      {
        product_id: '',
        variant_id: '',
        product_name: '',
        sku: '',
        quantity: 1,
        unit_price: 0,
        line_total: 0
      }
    ]);
    setIsDirty(true);
  };

  const handleRemoveRow = (index: number) => {
    if (lines.length <= 1) {
      setLines([
        {
          product_id: '',
          variant_id: '',
          product_name: '',
          sku: '',
          quantity: 1,
          unit_price: 0,
          line_total: 0
        }
      ]);
      return;
    }
    setLines(prev => prev.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  const handleVariantChange = (index: number, variantIdVal: string) => {
    const matched = variants.find(v => String(v.id) === variantIdVal);
    const vImg = (matched?.image_paths && Array.isArray(matched.image_paths) && matched.image_paths[0]) || matched?.image_path || matched?.image_url || '';
    setLines(prev => prev.map((row, idx) => {
      if (idx !== index) return row;
      const unitPrice = matched?.sale_price ? Number(matched.sale_price) : row.unit_price;
      const qty = row.quantity || 1;
      return {
        ...row,
        variant_id: variantIdVal,
        product_id: matched ? String(matched.product_id || variantIdVal) : row.product_id,
        product_name: matched?.name || '',
        sku: matched?.sku_code || '',
        unit_price: unitPrice,
        line_total: qty * unitPrice,
        image_url: vImg || row.image_url
      };
    }));
    setIsDirty(true);
  };

  const handleQuantityChange = (index: number, val: number) => {
    const qty = Math.max(1, val);
    setLines(prev => prev.map((row, idx) => {
      if (idx !== index) return row;
      return {
        ...row,
        quantity: qty,
        line_total: qty * row.unit_price
      };
    }));
    setIsDirty(true);
  };

  const handleUnitPriceChange = (index: number, val: number) => {
    const price = Math.max(0, val);
    setLines(prev => prev.map((row, idx) => {
      if (idx !== index) return row;
      return {
        ...row,
        unit_price: price,
        line_total: row.quantity * price
      };
    }));
    setIsDirty(true);
  };

  const sharedProps = {
    id,
    isEdit,
    isView,
    loading,
    organisations,
    variants,
    autoGenerateQuotationNumber,
    setAutoGenerateQuotationNumber,
    quotationNumber,
    setQuotationNumber,
    customerId,
    setCustomerId,
    customerNameSnapshot,
    customerGstin,
    setCustomerGstin,
    customerPan,
    setCustomerPan,
    customerRegType,
    setCustomerRegType,
    placeOfSupply,
    setPlaceOfSupply,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    status,
    setStatus,
    version,
    quotationDate,
    setQuotationDate,
    expiryDate,
    setExpiryDate,
    discountAmount,
    setDiscountAmount,
    taxAmount,
    setTaxAmount,
    notes,
    setNotes,
    terms,
    setTerms,
    lines,
    handleAddRow,
    handleRemoveRow,
    handleVariantChange,
    handleQuantityChange,
    handleUnitPriceChange,
    calculatedSubtotal,
    calculatedGrandTotal,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleCancel,
    handleSave,
    setIsDirty,
    onEditNavigate: () => navigate(`/sales-quotations/${id}/edit${window.location.search}`),
    onOpenConvertModal: () => setShowConvertModal(true),
    canConvert: isQuotationConvertible(status),
  };

  const [showConvertModal, setShowConvertModal] = useState(false);

  return (
    <>
      {isDesktop ? (
        <QuotationFormPageDesktop {...sharedProps} />
      ) : (
        <QuotationFormPageMobile {...sharedProps} />
      )}

      {id && (
        <ConvertQuotationModal
          isOpen={showConvertModal}
          onClose={() => setShowConvertModal(false)}
          quotation={{
            id: Number(id),
            quotation_number: quotationNumber,
            version: version,
            customer_id: customerId,
            status: status,
            is_active: true,
            subtotal: calculatedSubtotal,
            discount_amount: discountAmount,
            tax_amount: taxAmount,
            total_amount: calculatedGrandTotal,
            quotation_date: quotationDate,
          }}
          onConverted={(order) => {
            navigate(`/sales-orders/${order.id}/edit`);
          }}
        />
      )}
    </>
  );
};

