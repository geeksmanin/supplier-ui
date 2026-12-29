import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast, useFormDraft } from '@geeksman/core-ui';
import { fetchCatalogueVariants, fetchCatalogueVariantById, lookupHSNReference } from '@geeksman/catalogue';
import { useOrganisations, useContacts } from '@geeksman/contacts';
import { SelectedResourceConfig } from '../components/PlanEditionSelector';
import { generateRandomLicenseKey, SubscriptionFormProps } from '../components/SubscriptionForm';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';
import { CreateSubscriptionPayload, SubscriptionItem } from './useSubscriptionManagement';

export interface UseSubscriptionOperationFormParams {
  onSuccess: (created: SubscriptionItem) => void;
  onCancel?: () => void;
  createSubscription: (payload: CreateSubscriptionPayload) => Promise<SubscriptionItem | null>;
}

/**
 * Encapsulates all state, catalogue metadata fetching, resource quota mapping,
 * custom contract rate overrides, GST calculation, and draft auto-save for the
 * Samwad Subscriptions Manager creation wizard (parity with Admin Panel).
 */
export function useSubscriptionOperationForm({
  onSuccess,
  onCancel,
  createSubscription,
}: UseSubscriptionOperationFormParams): SubscriptionFormProps {
  const { showToast } = useToast();

  const { organisations: fetchedOrgs } = useOrganisations({ limit: 500 });
  const { fetchContacts } = useContacts();
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [hrStaffList, setHrStaffList] = useState<any[]>([]);
  const [fetchedContacts, setFetchedContacts] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [productVariantId, setProductVariantId] = useState('');
  const [subscriptionName, setSubscriptionName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [autoGenerateLicense, setAutoGenerateLicense] = useState(false);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [renewalPrice, setRenewalPrice] = useState(0);
  const [cgstRate, setCgstRate] = useState(0);
  const [sgstRate, setSgstRate] = useState(0);
  const [igstRate, setIgstRate] = useState(0);
  const [brand, setBrand] = useState('MargERP');
  const [group, setGroup] = useState('Default Group');
  const [competitor, setCompetitor] = useState('');
  const [salesPersonId, setSalesPersonId] = useState('');
  const [competitorId, setCompetitorId] = useState('');
  const [serviceProvider, setServiceProvider] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [assignedTeamId, setAssignedTeamId] = useState('');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [parentSubscriptionId, setParentSubscriptionId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [remarks, setRemarks] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [resources, setResources] = useState<SelectedResourceConfig[]>([]);
  const [variantDetail, setVariantDetail] = useState<any>(null);
  const [hsnRecord, setHsnRecord] = useState<any>(null);
  const [loadingSalesPerson, setLoadingSalesPerson] = useState(false);

  useEffect(() => {
    const loadStaffContacts = async () => {
      setLoadingStaff(true);
      try {
        const res = await fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 500 } as any);
        const list = Array.isArray(res?.data) ? res.data : [];
        setFetchedContacts(list);
        setHrStaffList(list);
      } catch {
        // Silent fallback
      } finally {
        setLoadingStaff(false);
      }
    };
    loadStaffContacts();
  }, [fetchContacts]);

  useEffect(() => {
    if (Array.isArray(fetchedOrgs) && fetchedOrgs.length > 0) {
      setOrganisations(fetchedOrgs);
    }
  }, [fetchedOrgs]);

  const staffContacts = useMemo(() => {
    const list = Array.isArray(fetchedContacts) ? fetchedContacts : [];
    const employees = list.filter((c: any) => !c.role || String(c.role).toUpperCase() === 'EMPLOYEE');
    return employees.length > 0 ? employees : hrStaffList;
  }, [fetchedContacts, hrStaffList]);

  const teams = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    (hrStaffList || []).forEach((s: any) => {
      if (s.team_id && s.team_name) {
        map.set(String(s.team_id), { id: String(s.team_id), name: s.team_name });
      }
    });
    return Array.from(map.values());
  }, [hrStaffList]);

  const salesPersonOptions = useMemo(
    () =>
      (staffContacts || []).map((c: any) => ({
        label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
        value: String(c.id),
      })),
    [staffContacts]
  );

  const competitorOptions = useMemo(
    () =>
      (organisations || []).map((o: any) => ({
        label: o.name || o.display_name || `Org #${o.id}`,
        value: String(o.id),
      })),
    [organisations]
  );

  const currentFormData = useMemo(
    () => ({
      customerId,
      productId,
      productVariantId,
      subscriptionName,
      licenseNumber,
      startDate,
      endDate,
      quantity,
      unitPrice,
      renewalPrice,
      cgstRate,
      sgstRate,
      igstRate,
      salesPersonId,
      competitorId,
      assignedTeamId,
      assignedStaffId,
      remarks,
    }),
    [
      customerId,
      productId,
      productVariantId,
      subscriptionName,
      licenseNumber,
      startDate,
      endDate,
      quantity,
      unitPrice,
      renewalPrice,
      cgstRate,
      sgstRate,
      igstRate,
      salesPersonId,
      competitorId,
      assignedTeamId,
      assignedStaffId,
      remarks,
    ]
  );

  const handleRestore = useCallback(
    (data: any) => {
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
      if (data.salesPersonId) setSalesPersonId(data.salesPersonId);
      if (data.competitorId) setCompetitorId(data.competitorId);
      if (data.assignedTeamId) setAssignedTeamId(data.assignedTeamId);
      if (data.assignedStaffId) setAssignedStaffId(data.assignedStaffId);
      if (data.remarks) setRemarks(data.remarks);
      showToast('Draft restored', 'info');
    },
    [showToast]
  );

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'subscription-agent-new',
    formData: currentFormData,
    isEdit: false,
    onRestore: handleRestore,
  });

  useEffect(() => {
    const loadCatalogueVariants = async () => {
      try {
        const list = await fetchCatalogueVariants({ product_type: 'subscription', limit: 100 });
        const variantList: any[] = [];
        (Array.isArray(list) ? list : []).forEach((v: any) => {
          const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(
            { name: v.product_name || v.product?.name, brand_name: v.brand_name || v.product?.brand_name },
            v
          );
          const vPrice = Number(v.sale_price ?? v.salePrice ?? v.mrp ?? v.retail_price ?? v.selling_price ?? v.price ?? 0);
          variantList.push({
            id: String(v.id),
            productId: String(v.product_id || v.productId || ''),
            product_id: v.product_id || v.productId,
            product_name: v.product_name || v.product?.name || '',
            variant_name: v.name || editionName || '',
            brand_name: v.brand_name || v.product?.brand_name || '',
            name: displayName,
            label: displayLabel,
            edition: editionName,
            sku: v.sku_code || v.sku || '',
            price: vPrice,
            sale_price: vPrice,
            product_type: 'subscription',
            subscription_rule: v.subscription_rule || v.SubscriptionRule || v.product?.subscription_rule,
          });
        });
        setVariants(variantList);
      } catch (err) {
        console.error('[useSubscriptionOperationForm] catalogue fetch error:', err);
      }
    };
    loadCatalogueVariants();
  }, []);

  const handleSelectEditionVariant = useCallback(async (vId: string, variant: any) => {
    setProductVariantId(vId);
    if (variant?.productId || variant?.product_id) {
      setProductId(String(variant.productId || variant.product_id));
    }
    if (variant?.name) setSubscriptionName(variant.name);

    try {
      const vd = await fetchCatalogueVariantById(vId);
      setVariantDetail(vd);

      const basePrice = Number(vd?.sale_price ?? vd?.mrp ?? variant?.sale_price ?? variant?.price ?? 0);
      setUnitPrice(basePrice);
      const baseRenewal = Number((vd as any)?.subscription_rule?.base_renewal_price ?? basePrice);
      setRenewalPrice(baseRenewal);

      const rules = (vd as any)?.subscription_rule?.resource_rules || variant?.subscription_rule?.resource_rules || [];
      setResources(
        rules.map((r: any) => ({
          resource_type: (r.resource_type || r.resource_code || 'USER_SEATS').toUpperCase(),
          display_name: r.display_name || r.resource_code || 'User Seats',
          included_quantity: Number(r.included_quantity || 1),
          purchased_headroom: 0,
          active_quantity: Number(r.included_quantity || 1),
          addon_purchase_rate: Number(r.addon_purchase_rate ?? r.extra_purchase_rate ?? 0),
          addon_renewal_rate: Number(r.addon_renewal_rate ?? r.renewal_rate ?? 0),
        }))
      );

      if ((vd as any)?.hsn_sac_code_id) {
        const hsn = await lookupHSNReference(String((vd as any).hsn_sac_code_id)).catch(() => null);
        if (hsn) {
          setHsnRecord(hsn);
          const rate = Number((hsn as any).gst_rate || 0);
          setCgstRate(rate / 2);
          setSgstRate(rate / 2);
          setIgstRate(0);
        }
      }
    } catch {
      const fallbackPrice = Number(variant?.sale_price ?? variant?.price ?? 0);
      setUnitPrice(fallbackPrice);
      setRenewalPrice(fallbackPrice);
    }
  }, []);

  const handleSetDuration = useCallback(
    (months: number) => {
      const base = startDate ? new Date(startDate) : new Date();
      base.setMonth(base.getMonth() + months);
      setEndDate(base.toISOString().split('T')[0]);
    },
    [startDate]
  );

  const handleGenerateLicenseKey = useCallback(() => {
    setLicenseNumber(generateRandomLicenseKey());
  }, []);

  const handlePriceCalculated = useCallback(() => {}, []);

  const handleRefreshSalesPerson = useCallback(async () => {
    setLoadingSalesPerson(true);
    try {
      const res = await fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 500 } as any);
      const list = Array.isArray(res?.data) ? res.data : [];
      setFetchedContacts(list);
      setHrStaffList(list);
      showToast('Refreshed Sales Person list', 'success');
    } finally {
      setLoadingSalesPerson(false);
    }
  }, [fetchContacts, showToast]);

  const handleRefreshStaff = useCallback(async () => {
    setLoadingStaff(true);
    try {
      const res = await fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 500 } as any);
      const list = Array.isArray(res?.data) ? res.data : [];
      setHrStaffList(list);
      showToast('Refreshed Staff list', 'success');
    } finally {
      setLoadingStaff(false);
    }
  }, [fetchContacts, showToast]);

  const handleSave = useCallback(async () => {
    if (!customerId) {
      showToast('Please select a customer organisation', 'error');
      return;
    }
    if (!productVariantId) {
      showToast('Please select a subscription plan', 'error');
      return;
    }

    setLoading(true);
    try {
      const finalKey = licenseNumber || generateRandomLicenseKey();
      const payload: CreateSubscriptionPayload = {
        customer_id: customerId,
        owner_id: ownerId || customerId,
        owner_type: 'organisation',
        product_id: productId || 'prod-geeksman-erp',
        product_variant_id: productVariantId,
        subscription_name: subscriptionName || 'Subscription Plan',
        license_number: finalKey,
        auto_generate: false,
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
        remarks: remarks || 'Activated via Subscriptions Manager Agent',
        resources: resources.map((r) => ({
          resource_code: r.resource_type,
          display_name: r.display_name,
          included_quantity: r.included_quantity,
          purchased_headroom: r.purchased_headroom,
          active_quantity: r.active_quantity,
          addon_purchase_rate: r.addon_purchase_rate,
          addon_renewal_rate: r.addon_renewal_rate,
        })),
      };

      const created = await createSubscription(payload);
      if (created) {
        handleClearDraft();
        onSuccess(created);
      }
    } finally {
      setLoading(false);
    }
  }, [
    customerId,
    productVariantId,
    productId,
    subscriptionName,
    licenseNumber,
    startDate,
    endDate,
    quantity,
    unitPrice,
    renewalPrice,
    cgstRate,
    sgstRate,
    igstRate,
    salesPersonId,
    competitorId,
    assignedTeamId,
    assignedStaffId,
    remarks,
    ownerId,
    resources,
    createSubscription,
    handleClearDraft,
    onSuccess,
    showToast,
  ]);

  return {
    isEdit: false,
    loading,
    customerId,
    setCustomerId,
    productId,
    setProductId,
    productVariantId,
    setProductVariantId,
    subscriptionName,
    setSubscriptionName,
    licenseNumber,
    setLicenseNumber,
    autoGenerateLicense,
    setAutoGenerateLicense,
    handleGenerateLicenseKey,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    handleSetDuration,
    quantity,
    setQuantity,
    unitPrice,
    setUnitPrice,
    renewalPrice,
    setRenewalPrice,
    cgstRate,
    setCgstRate,
    sgstRate,
    setSgstRate,
    igstRate,
    setIgstRate,
    brand,
    setBrand,
    group,
    setGroup,
    competitor,
    setCompetitor,
    salesPersonId,
    setSalesPersonId,
    competitorId,
    setCompetitorId,
    salesPersonOptions,
    competitorOptions,
    serviceProvider,
    setServiceProvider,
    assignedTeam,
    setAssignedTeam,
    assignedTeamId,
    setAssignedTeamId,
    assignedStaffId,
    setAssignedStaffId,
    teams,
    staffList: hrStaffList,
    parentSubscriptionId,
    setParentSubscriptionId,
    ownerId,
    setOwnerId,
    status,
    setStatus,
    remarks,
    setRemarks,
    organisations,
    setOrganisations,
    variants,
    setVariants,
    parentSubs: [],
    addons: [],
    handleAddAddon: () => {},
    handleRemoveAddon: () => {},
    handleUpdateAddon: () => {},
    handleGenerateAddonLicenseKey: () => {},
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleSave,
    handleCancel: () => onCancel?.(),
    handleClearForm: handleClearDraft,
    resources,
    setResources,
    isRenewModalOpen: false,
    setIsRenewModalOpen: () => {},
    subscriptionData: null,
    handleSelectEditionVariant,
    handlePriceCalculated,
    currentStep,
    setCurrentStep,
    variantDetail,
    hsnRecord,
    onRefreshTeams: handleRefreshStaff,
    onRefreshStaff: handleRefreshStaff,
    onRefreshSalesPerson: handleRefreshSalesPerson,
    loadingTeams: loadingStaff,
    loadingStaff,
    loadingSalesPerson,
  };
}
