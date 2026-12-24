import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast, useFormKeyboardShortcuts, useFormDraft } from '@geeksman/core-ui';
import { useOrganisations, useContacts } from '@geeksman/contacts';
import { fetchCatalogueVariants, fetchCatalogueVariantById, lookupHSNReference } from '@geeksman/catalogue';
import {
  fetchSubscriptionsList,
  fetchSubscriptionById,
  createSubscriptionRecord,
  updateSubscriptionRecord,
  deleteSubscriptionRecord,
  extractSubscriptionsArray,
  fetchHRTeamsList,
  fetchHRStaffList,
} from './useSubscription';
import {
  SubscriptionAddonItem,
  SubscriptionFormProps,
  generateRandomLicenseKey,
} from '../components/SubscriptionForm.types';
import { SelectedResourceConfig } from '../components/PlanEditionSelector';
import {
  formatSubscriptionPlanOption,
  getSubscriptionProvisioningNotes,
  parseSubscriptionMetadata,
} from '../utils/subscriptionPlan';

function mapCatalogueItemsToVariants(items: any[], productType: 'subscription' | 'addon'): any[] {
  const list: any[] = [];
  (items || []).forEach((item: any) => {
    const product = item.product || item;
    const variantsToUse = item.variants || item.Variants || (item.product_id ? [item] : []);
    if (variantsToUse.length > 0) {
      variantsToUse.forEach((v: any) => {
        const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(product, v);
        const vPrice = Number(
          v.sale_price ?? v.salePrice ?? v.mrp ?? v.retail_price ?? v.selling_price ?? v.price ?? product.sale_price ?? product.mrp ?? product.retail_price ?? 0
        );
        list.push({
          id: String(v.id),
          productId: String(product.id || v.product_id),
          product_id: product.id || v.product_id,
          product_name: product.name || v.product_name || '',
          variant_name: v.name || editionName || '',
          brand_name: product.brand_name || product.brand?.name || v.brand_name || '',
          name: displayName,
          label: displayLabel,
          edition: editionName,
          sku: v.sku_code || v.sku || product.sku_code || '',
          price: vPrice,
          sale_price: vPrice,
          product_type: productType,
          ...(productType === 'subscription'
            ? { subscription_rule: v.subscription_rule || v.SubscriptionRule || product.subscription_rule || product.SubscriptionRule }
            : {}),
        });
      });
    } else {
      const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(product);
      const pPrice = Number(product.sale_price ?? product.salePrice ?? product.mrp ?? product.retail_price ?? product.selling_price ?? product.price ?? 0);
      list.push({
        id: String(product.id),
        productId: String(product.id),
        product_id: product.id,
        product_name: product.name,
        variant_name: '',
        brand_name: product.brand_name || product.brand?.name || '',
        name: displayName,
        label: displayLabel,
        edition: editionName,
        sku: product.sku_code || '',
        price: pPrice,
        sale_price: pPrice,
        product_type: productType,
        ...(productType === 'subscription' ? { subscription_rule: product.subscription_rule || product.SubscriptionRule } : {}),
      });
    }
  });
  return list;
}

export interface UseSubscriptionFormOptions {
  subscriptionId?: string;
  draftKey?: string;
  disableKeyboardShortcuts?: boolean;
  onSuccess?: (subscription: any) => void;
  onCancel?: () => void;
}

export function useSubscriptionForm(options: UseSubscriptionFormOptions = {}) {
  const { id: routeId } = useParams<{ id: string }>();
  const id = options.subscriptionId ?? routeId;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const isEdit = !!id;

  const { organisations: hookOrgs, getOrganisationById } = useOrganisations({ autoFetch: true, limit: 1000 });
  const { fetchContacts } = useContacts();

  const paramCustomerId = searchParams.get('customerId') || '';
  const paramCustomerName = searchParams.get('customerName') || '';
  const paramProductId = searchParams.get('productId') || '';
  const paramVariantId = searchParams.get('variantId') || '';

  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState(paramCustomerId);
  const [productId, setProductId] = useState(paramProductId);
  const [productVariantId, setProductVariantId] = useState(paramVariantId);
  const [subscriptionName, setSubscriptionName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [autoGenerateLicense, setAutoGenerateLicense] = useState(false);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [renewalPrice, setRenewalPrice] = useState<number>(0);
  const [cgstRate, setCgstRate] = useState<number>(0);
  const [sgstRate, setSgstRate] = useState<number>(0);
  const [igstRate, setIgstRate] = useState<number>(0);
  const [brand, setBrand] = useState('MargERP');
  const [group, setGroup] = useState('Default Group');
  const [competitor, setCompetitor] = useState('');
  const [salesPersonId, setSalesPersonId] = useState('');
  const [competitorId, setCompetitorId] = useState('');
  const [staffContacts, setStaffContacts] = useState<any[]>([]);
  const [serviceProvider, setServiceProvider] = useState('');
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [loadingSalesPerson, setLoadingSalesPerson] = useState(false);
  const [assignedTeam, setAssignedTeam] = useState('');
  const [assignedTeamId, setAssignedTeamId] = useState('');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [teams, setTeams] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [parentSubscriptionId, setParentSubscriptionId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [ownerType, setOwnerType] = useState('Customer');
  const [status, setStatus] = useState('ACTIVE');
  const [remarks, setRemarks] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [addons, setAddons] = useState<SubscriptionAddonItem[]>([]);
  const [resources, setResources] = useState<SelectedResourceConfig[]>([]);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [variantDetail, setVariantDetail] = useState<any>(null);
  const [hsnRecord, setHsnRecord] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [organisations, setOrganisations] = useState<any[]>(() => {
    if (paramCustomerId && paramCustomerName) {
      return [{ id: paramCustomerId, name: decodeURIComponent(paramCustomerName) }];
    }
    return [];
  });
  const [variants, setVariants] = useState<any[]>([]);
  const [parentSubs, setParentSubs] = useState<any[]>([]);

  useEffect(() => {
    if (hookOrgs && hookOrgs.length > 0) {
      setOrganisations(prev => {
        const merged = [...prev];
        hookOrgs.forEach((o: any) => {
          if (!merged.some(item => String(item.id) === String(o.id))) {
            merged.push(o);
          }
        });
        return merged;
      });
    }
  }, [hookOrgs]);

  const salesPersonOptions = useMemo(() => {
    return (staffContacts || []).map((c: any) => ({
      label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
      value: String(c.id),
    }));
  }, [staffContacts]);

  const competitorOptions = useMemo(() => {
    return (organisations || []).map((o: any) => ({
      label: o.name || o.display_name || `Org #${o.id}`,
      value: String(o.id),
    }));
  }, [organisations]);

  useEffect(() => {
    if (paramCustomerId && paramCustomerName) {
      setOrganisations(prev => {
        if (!prev.some(o => String(o.id) === String(paramCustomerId))) {
          return [{ id: paramCustomerId, name: decodeURIComponent(paramCustomerName) }, ...prev];
        }
        return prev;
      });
      if (!customerId) setCustomerId(paramCustomerId);
    }
  }, [paramCustomerId, paramCustomerName, customerId]);

  const currentFormData = useMemo(() => ({
    currentStep, customerId, productId, productVariantId, subscriptionName, licenseNumber,
    startDate, endDate, quantity, unitPrice, renewalPrice, cgstRate, sgstRate, igstRate,
    brand, group, competitor, salesPersonId, competitorId, serviceProvider, assignedTeam,
    assignedTeamId, assignedStaffId, parentSubscriptionId, status, remarks, addons, resources,
  }), [
    currentStep, customerId, productId, productVariantId, subscriptionName, licenseNumber,
    startDate, endDate, quantity, unitPrice, renewalPrice, cgstRate, sgstRate, igstRate,
    brand, group, competitor, salesPersonId, competitorId, serviceProvider, assignedTeam,
    assignedTeamId, assignedStaffId, parentSubscriptionId, status, remarks, addons, resources,
  ]);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: options.draftKey || 'sales-subscription-new',
    formData: currentFormData,
    isEdit,
    onRestore: (data: any) => {
      if (data.customerId) setCustomerId(data.customerId);
      if (data.productId) setProductId(data.productId);
      if (data.productVariantId) setProductVariantId(data.productVariantId);
      if (data.subscriptionName) setSubscriptionName(data.subscriptionName);
      if (data.licenseNumber) setLicenseNumber(data.licenseNumber);
      if (data.startDate) setStartDate(data.startDate);
      if (data.endDate) setEndDate(data.endDate);
      if (data.quantity !== undefined) setQuantity(Number(data.quantity));
      if (data.unitPrice !== undefined) setUnitPrice(Number(data.unitPrice));
      if (data.renewalPrice !== undefined) setRenewalPrice(Number(data.renewalPrice));
      if (data.cgstRate !== undefined) setCgstRate(Number(data.cgstRate));
      if (data.sgstRate !== undefined) setSgstRate(Number(data.sgstRate));
      if (data.igstRate !== undefined) setIgstRate(Number(data.igstRate));
      if (data.brand) setBrand(data.brand);
      if (data.group) setGroup(data.group);
      if (data.competitor) setCompetitor(data.competitor);
      if (data.salesPersonId) setSalesPersonId(data.salesPersonId);
      if (data.competitorId) setCompetitorId(data.competitorId);
      if (data.serviceProvider) setServiceProvider(data.serviceProvider);
      if (data.assignedTeam) setAssignedTeam(data.assignedTeam);
      if (data.assignedTeamId) setAssignedTeamId(data.assignedTeamId);
      if (data.assignedStaffId) setAssignedStaffId(data.assignedStaffId);
      if (data.parentSubscriptionId) setParentSubscriptionId(data.parentSubscriptionId);
      if (data.status) setStatus(data.status);
      if (data.remarks) setRemarks(data.remarks);
      if (Array.isArray(data.addons)) setAddons(data.addons);
      if (Array.isArray(data.resources)) setResources(data.resources);
      showToast('Restored unsaved draft successfully', 'info');
    },
  });

  const handleGenerateLicenseKey = useCallback(() => {
    setLicenseNumber(generateRandomLicenseKey());
  }, []);

  const handleSetDuration = useCallback((months: number) => {
    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    end.setMonth(end.getMonth() + months);
    setEndDate(end.toISOString().split('T')[0]);
  }, [startDate]);

  const handleAddAddon = useCallback(() => {
    const defaultEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setAddons(prev => [
      ...prev,
      {
        id: `addon_${Date.now()}_${prev.length + 1}`,
        product_variant_id: '',
        product_id: '',
        subscription_name: '',
        license_number: '',
        auto_generate: false,
        quantity: 1,
        unit_price: 0,
        start_date: startDate || new Date().toISOString().split('T')[0],
        end_date: endDate || defaultEnd,
        status: 'ACTIVE',
        remarks: '',
      },
    ]);
  }, [startDate, endDate]);

  const handleRemoveAddon = useCallback((index: number) => {
    setAddons(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateAddon = useCallback((index: number, field: keyof SubscriptionAddonItem, value: any) => {
    setAddons(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      if (field === 'product_variant_id') {
        const match = variants.find(v => String(v.id) === String(value));
        if (match) {
          next[index].subscription_name = match.name || match.label || '';
          next[index].product_id = match.product_id || match.productId || '';
          if (match.price) next[index].unit_price = Number(match.price);
        }
      }
      return next;
    });
  }, [variants]);

  const handleGenerateAddonLicenseKey = useCallback((index: number) => {
    setAddons(prev => {
      const next = [...prev];
      next[index] = { ...next[index], license_number: generateRandomLicenseKey() };
      return next;
    });
  }, []);

  const handleClearForm = useCallback(() => {
    setCustomerId('');
    setProductId('');
    setProductVariantId('');
    setSubscriptionName('');
    setLicenseNumber(autoGenerateLicense ? generateRandomLicenseKey() : '');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setQuantity(1);
    setUnitPrice(0);
    setRenewalPrice(0);
    setCgstRate(0);
    setSgstRate(0);
    setIgstRate(0);
    setBrand('MargERP');
    setGroup('Default Group');
    setCompetitor('');
    setSalesPersonId('');
    setCompetitorId('');
    setServiceProvider('');
    setAssignedTeam('');
    setAssignedTeamId('');
    setAssignedStaffId('');
    setParentSubscriptionId('');
    setRemarks('');
    setAddons([]);
    setResources([]);
    handleClearDraft();
  }, [autoGenerateLicense, handleClearDraft]);

  const fetchTeams = useCallback(async (notify = false) => {
    setLoadingTeams(true);
    try {
      const teamsArr = await fetchHRTeamsList(1000);
      setTeams(teamsArr);
      if (notify) showToast(`Refreshed ${teamsArr.length} HR Teams`, 'success');
    } catch (err: any) {
      if (notify) showToast('Failed to refresh HR Teams: ' + (err?.message || ''), 'error');
    } finally {
      setLoadingTeams(false);
    }
  }, [showToast]);

  const fetchStaffList = useCallback(async (notify = false) => {
    setLoadingStaff(true);
    try {
      const [hrStaff, contactRes] = await Promise.all([
        fetchHRStaffList().catch(() => []),
        fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 1000 }).catch(() => ({ data: [] })),
      ]);
      const contactStaff = contactRes.data || [];
      const map = new Map();
      hrStaff.forEach((s: any) => map.set(String(s.id), s));
      (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => {
        if (!map.has(String(s.id))) map.set(String(s.id), s);
      });
      const combined = Array.from(map.values());
      setStaffList(combined);
      if (notify) showToast(`Refreshed ${combined.length} Staff members`, 'success');
    } catch (err: any) {
      if (notify) showToast('Failed to refresh Staff: ' + (err?.message || ''), 'error');
    } finally {
      setLoadingStaff(false);
    }
  }, [fetchContacts, showToast]);

  const fetchSalesPersonList = useCallback(async (notify = false) => {
    setLoadingSalesPerson(true);
    try {
      const [contactRes, hrStaff] = await Promise.all([
        fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 1000 }).catch(() => ({ data: [] })),
        fetchHRStaffList().catch(() => []),
      ]);
      const contactStaff = contactRes.data || [];
      const map = new Map();
      (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => map.set(String(s.id), s));
      hrStaff.forEach((s: any) => {
        if (!map.has(String(s.id))) map.set(String(s.id), s);
      });
      const combined = Array.from(map.values());
      setStaffContacts(combined);
      if (notify) showToast(`Refreshed ${combined.length} Sales Person contacts`, 'success');
    } catch (err: any) {
      if (notify) showToast('Failed to refresh Sales Person list: ' + (err?.message || ''), 'error');
    } finally {
      setLoadingSalesPerson(false);
    }
  }, [fetchContacts, showToast]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [subBody, subVars, addonVars, staffRes, teamsArr, hrStaff] = await Promise.all([
          fetchSubscriptionsList({ status: 'ACTIVE', limit: 50 }),
          fetchCatalogueVariants({ product_type: 'subscription', limit: 100 }),
          fetchCatalogueVariants({ product_type: 'addon', limit: 100 }),
          fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 1000 }).catch(() => ({ data: [] })),
          fetchHRTeamsList(1000).catch(() => []),
          fetchHRStaffList().catch(() => []),
        ]);
        setParentSubs(extractSubscriptionsArray(subBody));

        const contactStaff = staffRes.data || [];
        const combinedMap = new Map();
        hrStaff.forEach((s: any) => combinedMap.set(String(s.id), s));
        (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => {
          if (!combinedMap.has(String(s.id))) combinedMap.set(String(s.id), s);
        });
        const combinedStaff = Array.from(combinedMap.values());
        setStaffList(combinedStaff);
        setStaffContacts(contactStaff.length > 0 ? contactStaff : combinedStaff);
        setTeams(teamsArr);

        const subVariantList = [
          ...mapCatalogueItemsToVariants(subVars?.data || [], 'subscription'),
          ...mapCatalogueItemsToVariants(addonVars?.data || [], 'addon'),
        ];

        if (subVariantList.length > 0) {
          setVariants(prev => {
            const next = [...subVariantList];
            prev.forEach(p => {
              if (!next.some(n => String(n.id) === String(p.id))) {
                next.push(p);
              }
            });
            return next;
          });
        }
      } catch (err) {
        console.error('Failed to load parent subscriptions / catalogue:', err);
      }
    };

    fetchMetadata();
  }, [fetchContacts]);

  useEffect(() => {
    if (!isEdit || !id) return;

    const fetchSubscription = async () => {
      setLoading(true);
      try {
        const body = await fetchSubscriptionById(id);
        const sub = body?.data;
        if (sub) {
          setSubscriptionData(sub);
          setCustomerId(sub.customer_id || '');
          setProductId(sub.product_id || '');
          setProductVariantId(sub.product_variant_id || '');
          setSubscriptionName(sub.subscription_name || '');
          setLicenseNumber(sub.license_number || '');
          if (sub.start_date) setStartDate(new Date(sub.start_date).toISOString().split('T')[0]);
          if (sub.end_date) setEndDate(new Date(sub.end_date).toISOString().split('T')[0]);
          setQuantity(sub.quantity || 1);
          setUnitPrice(sub.unit_price || 0);
          setRenewalPrice(sub.renewal_price || 0);
          setCgstRate(sub.cgst_rate || 0);
          setSgstRate(sub.sgst_rate || 0);
          setIgstRate(sub.igst_rate || 0);
          setParentSubscriptionId(sub.parent_subscription_id || '');
          setOwnerId(sub.owner_id || '');
          setOwnerType(sub.owner_type || 'Customer');
          setStatus(sub.status || 'ACTIVE');
          if (sub.sales_person_id) setSalesPersonId(sub.sales_person_id);
          if (sub.competitor_id) setCompetitorId(sub.competitor_id);
          if (sub.assigned_team_id) setAssignedTeamId(sub.assigned_team_id);
          if (sub.assigned_staff_id) setAssignedStaffId(sub.assigned_staff_id);

          const subResList = sub.resources || sub.Resources || [];
          if (subResList.length > 0) {
            setResources(
              subResList.map((r: any) => ({
                resource_type: r.resource_type || r.resource_code || 'USER',
                display_name: r.display_name || r.resource_type || 'User Seats',
                included_quantity: Number(r.included_quantity) || 0,
                purchased_headroom: Number(r.purchased_headroom) || 0,
                active_quantity: Number(r.active_quantity) || 1,
                addon_purchase_rate: Number(r.addon_purchase_rate) || 0,
                addon_renewal_rate: Number(r.addon_renewal_rate) || 0,
              }))
            );
          }

          const meta = parseSubscriptionMetadata(sub.metadata);
          if (meta.brand) setBrand(meta.brand);
          if (meta.group) setGroup(meta.group);
          if (meta.competitor) setCompetitor(meta.competitor);
          if (meta.service_provider) setServiceProvider(meta.service_provider);
          if (meta.assigned_team) setAssignedTeam(meta.assigned_team);
          const loadedNotes = getSubscriptionProvisioningNotes(sub);
          if (loadedNotes) setRemarks(loadedNotes);

          if (sub.customer_id) {
            getOrganisationById(sub.customer_id)
              .then(org => {
                if (org) {
                  setOrganisations(prev => (!prev.some(o => String(o.id) === String(org.id)) ? [...prev, org] : prev));
                }
              })
              .catch(() => {});
          }

          if (sub.product_variant_id) {
            fetchCatalogueVariantById(sub.product_variant_id)
              .then(v => {
                if (v) {
                  setVariantDetail(v);
                  const normalized = {
                    ...v,
                    product_type: (v as any).product_type || 'subscription',
                    product_name: (v as any).product_name || (v as any).product?.name || sub.subscription_name || '',
                    label: (v as any).label || v.name || sub.subscription_name || '',
                  };
                  setVariants(prev => {
                    const idx = prev.findIndex(x => String(x.id) === String(v.id));
                    if (idx === -1) return [...prev, normalized];
                    return prev.map((x, i) => (i === idx ? { ...x, ...normalized } : x));
                  });
                }
              })
              .catch(() => {});
          }
        }
      } catch {
        showToast('Failed to load subscription details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [id, isEdit, getOrganisationById, showToast]);

  useEffect(() => {
    if (!productVariantId) return;
    if (isEdit && variantDetail) return;

    const match = variants.find(v => String(v.id) === String(productVariantId));
    if (match) {
      if (match.name || match.label) setSubscriptionName(match.name || match.label || '');
      if (match.product_id || match.productId) setProductId(match.product_id || match.productId || '');
    }

    const fetchVariantDetail = async () => {
      try {
        const v: any = await fetchCatalogueVariantById(productVariantId);
        if (!v) return;

        setVariantDetail(v);
        const salePrice = Number(v.sale_price ?? v.mrp ?? 0);
        if (salePrice > 0) setUnitPrice(prev => (prev > 0 ? prev : salePrice));
        const baseRenewal = Number(v.subscription_rule?.base_renewal_price ?? salePrice);
        if (baseRenewal > 0) setRenewalPrice(prev => (prev > 0 ? prev : baseRenewal));

        if (!subscriptionName && (v.name || match?.name)) {
          setSubscriptionName(v.name || match?.name || '');
        }

        const rules = v.subscription_rule?.resource_rules ?? [];
        if (rules.length > 0 && resources.length === 0) {
          setResources(
            rules.map((r: any) => ({
              resource_type: r.resource_type ?? r.resource_code ?? 'USER',
              display_name: r.display_name || r.resource_type || 'Resource',
              included_quantity: Number(r.included_quantity) || 0,
              purchased_headroom: 0,
              active_quantity: Number(r.included_quantity) || 1,
              addon_purchase_rate: Number(r.addon_purchase_rate ?? r.extra_purchase_rate ?? 0),
              addon_renewal_rate: Number(r.addon_renewal_rate ?? r.renewal_rate ?? 0),
            }))
          );
        }

        const hsnCode = v.hsn;
        if (hsnCode) {
          try {
            const hsnData = await lookupHSNReference(hsnCode);
            if (hsnData) {
              setHsnRecord(hsnData);
              const igst = Number(hsnData.igst ?? 18);
              setCgstRate(igst / 2);
              setSgstRate(igst / 2);
              setIgstRate(igst);
            }
          } catch {
            setCgstRate(9);
            setSgstRate(9);
            setIgstRate(18);
          }
        }
      } catch (err) {
        console.error('Failed to fetch variant detail:', err);
      }
    };

    fetchVariantDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productVariantId, isEdit]);

  const handleSelectEditionVariant = useCallback((variantId: string, variant: any) => {
    setProductVariantId(variantId);
    if (variant.productId || variant.product_id) setProductId(variant.productId || variant.product_id);
    if (variant.name || variant.label) setSubscriptionName(variant.name || variant.label);
    if (variant.sale_price) setUnitPrice(Number(variant.sale_price));
    else if (variant.price) setUnitPrice(Number(variant.price));
    if (variant.subscription_rule?.base_renewal_price) {
      setRenewalPrice(Number(variant.subscription_rule.base_renewal_price));
    } else if (variant.sale_price) {
      setRenewalPrice(Number(variant.sale_price));
    }
    setResources([]);
    setVariantDetail(null);
    setHsnRecord(null);
  }, []);

  const handlePriceCalculated = useCallback((pricing: any) => {
    if (!pricing) return;
    if (pricing.tax_rate) {
      const halfTax = Number(pricing.tax_rate) / 2;
      setCgstRate(prev => (prev === 0 ? halfTax : prev));
      setSgstRate(prev => (prev === 0 ? halfTax : prev));
      setIgstRate(prev => (prev === 0 ? Number(pricing.tax_rate) : prev));
    }
  }, []);

  const handleSave = async () => {
    if (isEdit && id) {
      try {
        setLoading(true);
        const { remarks: _prevRemarks, ...existingMeta } = parseSubscriptionMetadata(subscriptionData?.metadata);
        const trimmedNotes = remarks.trim();
        const payload: any = {
          customer_id: customerId,
          product_id: productId,
          product_variant_id: productVariantId,
          subscription_name: subscriptionName,
          license_number: licenseNumber,
          status,
          start_date: startDate ? new Date(startDate).toISOString() : undefined,
          end_date: endDate ? new Date(endDate).toISOString() : undefined,
          quantity: Number(quantity) || 1,
          unit_price: Number(unitPrice) || 0,
          renewal_price: Number(renewalPrice) || 0,
          cgst_rate: Number(cgstRate) || 0,
          sgst_rate: Number(sgstRate) || 0,
          igst_rate: Number(igstRate) || 0,
          sales_person_id: salesPersonId || null,
          competitor_id: competitorId || null,
          assigned_team_id: assignedTeamId || null,
          assigned_staff_id: assignedStaffId || null,
          parent_subscription_id: parentSubscriptionId || null,
          owner_id: ownerId || customerId,
          owner_type: ownerType || 'Customer',
          remarks: remarks || 'Subscription updated',
          metadata: {
            ...existingMeta,
            brand: brand || '',
            group: group || '',
            competitor: competitor || '',
            service_provider: serviceProvider || '',
            assigned_team: assignedTeam || '',
            ...(trimmedNotes ? { remarks: trimmedNotes } : {}),
          },
        };

        if (resources && resources.length > 0) {
          payload.resources = resources.map(r => ({
            resource_type: r.resource_type,
            display_name: r.display_name,
            included_quantity: r.included_quantity,
            purchased_headroom: r.purchased_headroom,
            active_quantity: r.active_quantity,
            addon_purchase_rate: r.addon_purchase_rate,
            addon_renewal_rate: r.addon_renewal_rate,
          }));
        }

        const updatedRes = await updateSubscriptionRecord(id, payload);
        showToast('Subscription updated successfully', 'success');
        if (options.onSuccess) {
          options.onSuccess(updatedRes?.data || updatedRes);
        } else {
          navigate('/subscriptions');
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.error?.message || err.response?.data?.message || 'Failed to update subscription';
        showToast(errorMsg, 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!customerId) {
      showToast('Step 1: Please select a customer account first', 'error');
      return;
    }
    if (!productVariantId) {
      showToast('Step 2: Please select a subscription product offering', 'error');
      return;
    }
    if (!licenseNumber) {
      showToast('Step 2: Please enter or generate a primary license key', 'error');
      return;
    }

    for (let i = 0; i < addons.length; i++) {
      const a = addons[i];
      if (!a.product_variant_id) {
        showToast(`Step 3: Please select a product offering for Add-on #${i + 1}`, 'error');
        return;
      }
      if (!a.license_number) {
        showToast(`Step 3: Please enter or generate a license key for Add-on #${i + 1}`, 'error');
        return;
      }
    }

    try {
      setLoading(true);
      const finalOwnerId = ownerId || customerId;
      const finalOwnerType = ownerType || 'organisation';

      const metadataPayload = {
        brand: brand || 'MargERP',
        group: group || 'Default Group',
        competitor: competitor || undefined,
        service_provider: serviceProvider || undefined,
        assigned_team: assignedTeam || undefined,
        remarks: remarks || undefined,
      };

      const parentPayload = {
        customer_id: customerId,
        product_id: productId,
        product_variant_id: productVariantId,
        subscription_name: subscriptionName,
        license_number: licenseNumber,
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        quantity: Number(quantity) || 1,
        unit_price: Number(unitPrice) || 0,
        renewal_price: Number(renewalPrice) || 0,
        cgst_rate: Number(cgstRate) || 0,
        sgst_rate: Number(sgstRate) || 0,
        igst_rate: Number(igstRate) || 0,
        sales_person_id: salesPersonId || undefined,
        competitor_id: competitorId || undefined,
        assigned_team_id: assignedTeamId || undefined,
        assigned_staff_id: assignedStaffId || undefined,
        parent_subscription_id: parentSubscriptionId || undefined,
        owner_id: finalOwnerId,
        owner_type: finalOwnerType,
        resources: resources.map(r => ({
          variant_id: productVariantId,
          resource_type: r.resource_type,
          display_name: r.display_name,
          included_quantity: r.included_quantity,
          purchased_headroom: r.purchased_headroom,
          active_quantity: r.active_quantity,
          addon_purchase_rate: r.addon_purchase_rate,
          addon_renewal_rate: r.addon_renewal_rate,
        })),
        metadata: metadataPayload,
      };

      const parentRes = await createSubscriptionRecord(parentPayload);
      const createdParent = parentRes?.data;
      const parentId = createdParent?.id || createdParent?.ID;

      if (addons.length > 0 && parentId) {
        await Promise.all(
          addons.map(a =>
            createSubscriptionRecord({
              customer_id: customerId,
              product_id: a.product_id || productId,
              product_variant_id: a.product_variant_id,
              subscription_name: a.subscription_name || `Addon - ${subscriptionName}`,
              license_number: a.license_number,
              start_date: new Date(a.start_date || startDate).toISOString(),
              end_date: new Date(a.end_date || endDate).toISOString(),
              quantity: Number(a.quantity) || 1,
              unit_price: Number(a.unit_price) || 0,
              parent_subscription_id: parentId,
              owner_id: finalOwnerId,
              owner_type: finalOwnerType,
              metadata: {
                remarks: a.remarks || undefined,
                brand: brand || undefined,
              },
            })
          )
        );
      }

      handleClearDraft();
      handleClearForm();
      showToast(
        addons.length > 0 ? `Subscription with ${addons.length} Add-on(s) created successfully` : 'Subscription created successfully',
        'success'
      );
      if (options.onSuccess) {
        options.onSuccess(createdParent);
      } else {
        navigate('/subscriptions');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || err.response?.data?.message || 'Failed to save subscription';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = useCallback(() => {
    if (options.onCancel) {
      options.onCancel();
    } else {
      navigate('/subscriptions');
    }
  }, [navigate, options]);

  const handleDeleteConfirm = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await deleteSubscriptionRecord(id);
      showToast('Subscription deleted successfully', 'success');
      navigate('/subscriptions');
    } catch (err: any) {
      console.error('Failed to delete subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to delete subscription', 'error');
    } finally {
      setLoading(false);
      setIsDeleteModalOpen(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: options.disableKeyboardShortcuts ? undefined : handleSave,
    onCancel: options.disableKeyboardShortcuts ? undefined : handleCancel,
  });

  const formProps: SubscriptionFormProps = {
    isEdit, loading, customerId, setCustomerId, productId, setProductId, productVariantId, setProductVariantId,
    subscriptionName, setSubscriptionName, licenseNumber, setLicenseNumber, autoGenerateLicense, setAutoGenerateLicense,
    handleGenerateLicenseKey, startDate, setStartDate, endDate, setEndDate, handleSetDuration, quantity, setQuantity,
    unitPrice, setUnitPrice, renewalPrice, setRenewalPrice, cgstRate, setCgstRate, sgstRate, setSgstRate,
    igstRate, setIgstRate, brand, setBrand, group, setGroup, competitor, setCompetitor, salesPersonId, setSalesPersonId,
    competitorId, setCompetitorId, salesPersonOptions, competitorOptions, serviceProvider, setServiceProvider,
    assignedTeam, setAssignedTeam, assignedTeamId, setAssignedTeamId, assignedStaffId, setAssignedStaffId,
    teams, staffList, parentSubscriptionId, setParentSubscriptionId, ownerId, setOwnerId, status, setStatus,
    remarks, setRemarks, organisations, setOrganisations, variants, setVariants, parentSubs, addons,
    handleAddAddon, handleRemoveAddon, handleUpdateAddon, handleGenerateAddonLicenseKey,
    hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleSave,
    handleDelete: isEdit ? () => setIsDeleteModalOpen(true) : undefined,
    handleCancel, handleClearForm, resources, setResources, isRenewModalOpen, setIsRenewModalOpen,
    subscriptionData, handleSelectEditionVariant, handlePriceCalculated, currentStep, setCurrentStep,
    variantDetail, hsnRecord,
    onRefreshTeams: () => fetchTeams(true),
    onRefreshStaff: () => fetchStaffList(true),
    onRefreshSalesPerson: () => fetchSalesPersonList(true),
    loadingTeams, loadingStaff, loadingSalesPerson,
  };

  return {
    formProps,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleDeleteConfirm,
  };
}
