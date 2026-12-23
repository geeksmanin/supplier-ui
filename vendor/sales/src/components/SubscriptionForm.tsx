import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, useFormKeyboardShortcuts, useFormDraft, ConfirmModal } from '@geeksman/core-ui';
import { SubscriptionFormDesktop } from './SubscriptionForm.desktop';
import { SubscriptionFormMobile } from './SubscriptionForm.mobile';
import { SelectedResourceConfig } from './PlanEditionSelector';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';


export interface SubscriptionAddonItem {
  id: string;
  product_variant_id: string;
  product_id: string;
  subscription_name: string;
  license_number: string;
  auto_generate: boolean;
  quantity: number;
  unit_price?: number;
  start_date: string;
  end_date: string;
  remarks?: string;
  status: string;
}

export interface SubscriptionFormProps {
  isEdit: boolean;
  loading: boolean;
  customerId: string;
  setCustomerId: (val: string) => void;
  productId: string;
  setProductId: (val: string) => void;
  productVariantId: string;
  setProductVariantId: (val: string) => void;
  subscriptionName: string;
  setSubscriptionName: (val: string) => void;
  licenseNumber: string;
  setLicenseNumber: (val: string) => void;
  autoGenerateLicense: boolean;
  setAutoGenerateLicense: (val: boolean) => void;
  handleGenerateLicenseKey: () => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  handleSetDuration: (months: number) => void;
  quantity: number;
  setQuantity: (val: number) => void;
  unitPrice: number;
  setUnitPrice: (val: number) => void;
  renewalPrice: number;
  setRenewalPrice: (val: number) => void;
  cgstRate: number;
  setCgstRate: (val: number) => void;
  sgstRate: number;
  setSgstRate: (val: number) => void;
  igstRate: number;
  setIgstRate: (val: number) => void;
  brand: string;
  setBrand: (val: string) => void;
  group: string;
  setGroup: (val: string) => void;
  competitor: string;
  setCompetitor: (val: string) => void;
  salesPersonId: string;
  setSalesPersonId: (val: string) => void;
  competitorId: string;
  setCompetitorId: (val: string) => void;
  salesPersonOptions: { label: string; value: string }[];
  competitorOptions: { label: string; value: string }[];
  serviceProvider: string;
  setServiceProvider: (val: string) => void;
  assignedTeam: string;
  setAssignedTeam: (val: string) => void;
  assignedTeamId: string;
  setAssignedTeamId: (val: string) => void;
  assignedStaffId: string;
  setAssignedStaffId: (val: string) => void;
  teams: any[];
  staffList: any[];
  parentSubscriptionId: string;
  setParentSubscriptionId: (val: string) => void;
  ownerId: string;
  setOwnerId: (val: string) => void;
  status: string;
  setStatus: (val: string) => void;
  remarks: string;
  setRemarks: (val: string) => void;
  organisations: any[];
  setOrganisations: React.Dispatch<React.SetStateAction<any[]>>;
  variants: any[];
  setVariants: React.Dispatch<React.SetStateAction<any[]>>;
  parentSubs: any[];
  addons: SubscriptionAddonItem[];
  handleAddAddon: () => void;
  handleRemoveAddon: (index: number) => void;
  handleUpdateAddon: (index: number, field: keyof SubscriptionAddonItem, value: any) => void;
  handleGenerateAddonLicenseKey: (index: number) => void;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  handleSave: () => Promise<void>;
  handleDelete?: () => void;
  handleCancel: () => void;
  handleClearForm: () => void;
  resources: SelectedResourceConfig[];
  setResources: React.Dispatch<React.SetStateAction<SelectedResourceConfig[]>>;
  isRenewModalOpen: boolean;
  setIsRenewModalOpen: (val: boolean) => void;
  subscriptionData: any;
  handleSelectEditionVariant: (variantId: string, variant: any) => void;
  handlePriceCalculated: (pricing: any) => void;
  currentStep?: number;
  setCurrentStep?: (step: number) => void;
  variantDetail?: any;
  hsnRecord?: any;
  onRefreshTeams?: () => Promise<void>;
  onRefreshStaff?: () => Promise<void>;
  onRefreshSalesPerson?: () => Promise<void>;
  loadingTeams?: boolean;
  loadingStaff?: boolean;
  loadingSalesPerson?: boolean;
}

export const generateRandomLicenseKey = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const segment = (len: number) => Array.from({ length: len }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  return `LIC-${segment(4)}-${segment(4)}-${segment(4)}`;
};

export const SubscriptionForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;

  // URL Query Parameters prefill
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

  // Wizard step state (1=Customer, 2=Plan, 3=Resources+Dates, 4=Pricing Review)
  // Only active in create mode; edit mode skips the wizard
  const [currentStep, setCurrentStep] = useState(1);

  // Add-ons line items list
  const [addons, setAddons] = useState<SubscriptionAddonItem[]>([]);
  const [resources, setResources] = useState<SelectedResourceConfig[]>([]);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);

  // Variant detail (fetched from catalogue on variant select) — source of sale_price, subscription_rule, hsn
  const [variantDetail, setVariantDetail] = useState<any>(null);
  const [hsnRecord, setHsnRecord] = useState<any>(null);
  const [variantDetailLoading, setVariantDetailLoading] = useState(false);

  // Cached options list populated dynamically
  const [organisations, setOrganisations] = useState<any[]>(() => {
    if (paramCustomerId && paramCustomerName) {
      return [{ id: paramCustomerId, name: decodeURIComponent(paramCustomerName) }];
    }
    return [];
  });
  const [variants, setVariants] = useState<any[]>([]);
  const [parentSubs, setParentSubs] = useState<any[]>([]);

  const salesPersonOptions = useMemo(() => {
    return (staffContacts || []).map((c: any) => ({
      label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
      value: String(c.id)
    }));
  }, [staffContacts]);

  const competitorOptions = useMemo(() => {
    return (organisations || []).map((o: any) => ({
      label: o.name || o.display_name || `Org #${o.id}`,
      value: String(o.id)
    }));
  }, [organisations]);

  // If customer params arrive later or change, preserve in organisations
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

  // Draft Auto-Save using useFormDraft
  const currentFormData = useMemo(() => ({
    currentStep,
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
    brand,
    group,
    competitor,
    salesPersonId,
    competitorId,
    serviceProvider,
    assignedTeam,
    assignedTeamId,
    assignedStaffId,
    parentSubscriptionId,
    status,
    remarks,
    addons,
    resources
  }), [
    currentStep,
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
    brand,
    group,
    competitor,
    salesPersonId,
    competitorId,
    serviceProvider,
    assignedTeam,
    assignedTeamId,
    assignedStaffId,
    parentSubscriptionId,
    status,
    remarks,
    addons,
    resources
  ]);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'sales-subscription-new',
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
    }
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
    const newAddon: SubscriptionAddonItem = {
      id: `addon_${Date.now()}_${addons.length + 1}`,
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
      remarks: ''
    };
    setAddons(prev => [...prev, newAddon]);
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
          next[index].product_id = match.product_id || match.productId || '';
          if (!next[index].subscription_name) {
            next[index].subscription_name = match.name || match.label || 'Addon';
          }
          if (match.meta?.price !== undefined) {
            next[index].unit_price = Number(match.meta.price);
          }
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
    const newKey = autoGenerateLicense ? generateRandomLicenseKey() : '';
    setLicenseNumber(newKey);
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
    setOwnerId('');
    setOwnerType('Customer');
    setStatus('ACTIVE');
    setRemarks('');
    setAddons([]);
    handleClearDraft();
  }, [autoGenerateLicense, handleClearDraft]);

  const fetchTeams = useCallback(async (notify = false) => {
    setLoadingTeams(true);
    try {
      const res = await apiClient.get('/hr/teams', { params: { limit: 1000 } });
      const list = res.data?.data || res.data || [];
      const teamsArr = Array.isArray(list) ? list : [];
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
      const [hrRes, contactRes] = await Promise.all([
        apiClient.get('/hr/staff').catch(() => ({ data: { data: [] } })),
        apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }).catch(() => ({ data: { data: [] } }))
      ]);
      const hrStaff = hrRes.data?.data || hrRes.data || [];
      const contactStaff = contactRes.data?.data || contactRes.data || [];
      const map = new Map();
      (Array.isArray(hrStaff) ? hrStaff : []).forEach((s: any) => map.set(String(s.id), s));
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
  }, [showToast]);

  const fetchSalesPersonList = useCallback(async (notify = false) => {
    setLoadingSalesPerson(true);
    try {
      const [contactRes, hrRes] = await Promise.all([
        apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }).catch(() => ({ data: { data: [] } })),
        apiClient.get('/hr/staff').catch(() => ({ data: { data: [] } }))
      ]);
      const contactStaff = contactRes.data?.data || contactRes.data || [];
      const hrStaff = hrRes.data?.data || hrRes.data || [];
      const map = new Map();
      (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => map.set(String(s.id), s));
      (Array.isArray(hrStaff) ? hrStaff : []).forEach((s: any) => {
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
  }, [showToast]);

  // Initial fetch for parent subscriptions, catalogue products, customer organisations, HR teams, and staff
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [subRes, prodRes, addonRes, orgRes, staffRes, teamsRes, hrStaffRes] = await Promise.all([
          apiClient.get('/sales/subscriptions', { params: { status: 'ACTIVE', limit: 50 } }),
          apiClient.get('/catalogue/products', { params: { product_type: 'subscription', limit: 100 } }),
          apiClient.get('/catalogue/products', { params: { product_type: 'addon', limit: 100 } }),
          apiClient.get('/contacts/organisations', { params: { limit: 1000 } }).catch(() => ({ data: { data: [] } })),
          apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }).catch(() => ({ data: { data: [] } })),
          apiClient.get('/hr/teams', { params: { limit: 1000 } }).catch(() => ({ data: { data: [] } })),
          apiClient.get('/hr/staff').catch(() => ({ data: { data: [] } }))
        ]);
        setParentSubs(subRes.data?.data || []);

        const hrStaff = hrStaffRes.data?.data || hrStaffRes.data || [];
        const contactStaff = staffRes.data?.data || staffRes.data || [];
        const combinedMap = new Map();
        (Array.isArray(hrStaff) ? hrStaff : []).forEach((s: any) => combinedMap.set(String(s.id), s));
        (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => {
          if (!combinedMap.has(String(s.id))) combinedMap.set(String(s.id), s);
        });
        const combinedStaff = Array.from(combinedMap.values());
        setStaffList(combinedStaff);
        setStaffContacts(contactStaff.length > 0 ? contactStaff : combinedStaff);
        setTeams(teamsRes.data?.data || teamsRes.data || []);

        const fetchedOrgs = orgRes.data?.data || [];
        if (fetchedOrgs.length > 0) {
          setOrganisations(prev => {
            const merged = [...prev];
            fetchedOrgs.forEach((o: any) => {
              if (!merged.some(item => String(item.id) === String(o.id))) {
                merged.push(o);
              }
            });
            return merged;
          });
        }

        const subProds = prodRes.data?.data || [];
        const addonProds = addonRes.data?.data || [];

        const subVariantList: any[] = [];
        subProds.forEach((p: any) => {
          const variantsToUse = p.variants || p.Variants || [];
          if (variantsToUse.length > 0) {
            variantsToUse.forEach((v: any) => {
              const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
              const vPrice = Number(v.sale_price ?? v.salePrice ?? v.mrp ?? v.retail_price ?? v.selling_price ?? v.price ?? p.sale_price ?? p.mrp ?? p.retail_price ?? 0);
              subVariantList.push({
                id: String(v.id),
                productId: String(p.id),
                product_id: p.id,
                product_name: p.name,
                variant_name: v.name || editionName || '',
                brand_name: p.brand_name || p.brand?.name || v.brand_name || '',
                name: displayName,
                label: displayLabel,
                edition: editionName,
                sku: v.sku_code || v.sku || p.sku_code || '',
                price: vPrice,
                sale_price: vPrice,
                product_type: 'subscription',
                subscription_rule: v.subscription_rule || v.SubscriptionRule || p.subscription_rule || p.SubscriptionRule
              });
            });
          } else {
            const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
            const pPrice = Number(p.sale_price ?? p.salePrice ?? p.mrp ?? p.retail_price ?? p.selling_price ?? p.price ?? 0);
            subVariantList.push({
              id: String(p.id),
              productId: String(p.id),
              product_id: p.id,
              product_name: p.name,
              variant_name: '',
              brand_name: p.brand_name || p.brand?.name || '',
              name: displayName,
              label: displayLabel,
              edition: editionName,
              sku: p.sku_code || '',
              price: pPrice,
              sale_price: pPrice,
              product_type: 'subscription',
              subscription_rule: p.subscription_rule || p.SubscriptionRule
            });
          }
        });

        // Also merge addon variants
        addonProds.forEach((p: any) => {
          const variantsToUse = p.variants || p.Variants || [];
          if (variantsToUse.length > 0) {
            variantsToUse.forEach((v: any) => {
              const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
              const vPrice = Number(v.sale_price ?? v.salePrice ?? v.mrp ?? v.retail_price ?? v.selling_price ?? v.price ?? p.sale_price ?? p.mrp ?? p.retail_price ?? 0);
              subVariantList.push({
                id: String(v.id),
                productId: String(p.id),
                product_id: p.id,
                product_name: p.name,
                variant_name: v.name || editionName || '',
                brand_name: p.brand_name || p.brand?.name || v.brand_name || '',
                name: displayName,
                label: displayLabel,
                edition: editionName,
                sku: v.sku_code || v.sku || p.sku_code || '',
                price: vPrice,
                sale_price: vPrice,
                product_type: 'addon'
              });
            });
          } else {
            const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
            const pPrice = Number(p.sale_price ?? p.salePrice ?? p.mrp ?? p.retail_price ?? p.selling_price ?? p.price ?? 0);
            subVariantList.push({
              id: String(p.id),
              productId: String(p.id),
              product_id: p.id,
              product_name: p.name,
              variant_name: '',
              brand_name: p.brand_name || p.brand?.name || '',
              name: displayName,
              label: displayLabel,
              edition: editionName,
              sku: p.sku_code || '',
              price: pPrice,
              sale_price: pPrice,
              product_type: 'addon'
            });
          }
        });

        if (subVariantList.length > 0) {
          // Merge instead of replace — preserve any single variant already added by edit hydration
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
  }, []);

  // Hydration fetch for existing subscription record
  useEffect(() => {
    if (!isEdit) return;

    const fetchSubscription = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/sales/subscriptions/${id}`);
        const sub = res.data?.data;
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

          // Hydrate resources
          const subResList = sub.resources || sub.Resources || [];
          if (subResList.length > 0) {
            setResources(subResList.map((r: any) => ({
              resource_type: r.resource_type || r.resource_code || 'USER',
              display_name: r.display_name || r.resource_type || 'User Seats',
              included_quantity: Number(r.included_quantity) || 0,
              purchased_headroom: Number(r.purchased_headroom) || 0,
              active_quantity: Number(r.active_quantity) || 1,
              addon_purchase_rate: Number(r.addon_purchase_rate) || 0,
              addon_renewal_rate: Number(r.addon_renewal_rate) || 0,
            })));
          }

          // Extract metadata attributes
          if (sub.metadata) {
            try {
              const meta = typeof sub.metadata === 'string' ? JSON.parse(sub.metadata) : sub.metadata;
              if (meta.brand) setBrand(meta.brand);
              if (meta.group) setGroup(meta.group);
              if (meta.competitor) setCompetitor(meta.competitor);
              if (meta.service_provider) setServiceProvider(meta.service_provider);
              if (meta.assigned_team) setAssignedTeam(meta.assigned_team);
            } catch (_) {}
          }

          // Preload customer org if needed
          if (sub.customer_id) {
            apiClient.get(`/contacts/organisations/${sub.customer_id}`)
              .then(cRes => {
                const org = cRes.data?.data;
                if (org) {
                  setOrganisations(prev => {
                    if (!prev.some(o => String(o.id) === String(org.id))) {
                      return [...prev, org];
                    }
                    return prev;
                  });
                }
              })
              .catch(() => {});
          }

          // Preload variant info if needed
          if (sub.product_variant_id) {
            apiClient.get(`/catalogue/variants/${sub.product_variant_id}`)
              .then(vRes => {
                const v = vRes.data?.data;
                if (v) {
                  // Also set variantDetail so desktop/mobile forms can show the label
                  setVariantDetail(v);
                  // Normalize: ensure product_type and label are always present
                  const normalized = {
                    ...v,
                    product_type: v.product_type || 'subscription',
                    product_name: v.product_name || v.product?.name || sub.subscription_name || '',
                    label: v.label || v.name || sub.subscription_name || '',
                  };
                  setVariants(prev => {
                    const idx = prev.findIndex(x => String(x.id) === String(v.id));
                    if (idx === -1) return [...prev, normalized];
                    // Update existing entry with normalized data
                    return prev.map((x, i) => i === idx ? { ...x, ...normalized } : x);
                  });
                }
              })
              .catch(() => {});
          }
        }
      } catch (err) {
        showToast('Failed to load subscription details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [id, isEdit]);

  // Auto-fetch variant detail + HSN tax rates when a variant is selected
  // In create mode: drives price/rule/GST initialization.
  // In edit mode: drives variantDetail for display (prices already hydrated from subscription record).
  useEffect(() => {
    if (!productVariantId) return;
    if (isEdit && variantDetail) return; // Already set by edit hydration preload

    // Sync name from cached variant list (quick update before API comes back)
    const match = variants.find(v => String(v.id) === String(productVariantId));
    if (match) {
      if (match.name || match.label) setSubscriptionName(match.name || match.label || '');
      if (match.product_id || match.productId) setProductId(match.product_id || match.productId || '');
    }

    // Deep fetch: get variant detail with sale_price and subscription_rule
    const fetchVariantDetail = async () => {
      setVariantDetailLoading(true);
      try {
        const res = await apiClient.get(`/catalogue/variants/${productVariantId}`);
        const v = res.data?.data;
        if (!v) return;

        setVariantDetail(v);

        // Use sale_price as the default catalog base price (preserve any custom rate already entered)
        const salePrice = Number(v.sale_price ?? v.mrp ?? 0);
        if (salePrice > 0) setUnitPrice(prev => (prev > 0 ? prev : salePrice));
        const baseRenewal = Number(v.subscription_rule?.base_renewal_price ?? salePrice);
        if (baseRenewal > 0) setRenewalPrice(prev => (prev > 0 ? prev : baseRenewal));

        // Sync subscription name if not yet set
        if (!subscriptionName && (v.name || match?.name)) {
          setSubscriptionName(v.name || match?.name || '');
        }

        // Initialize resources from subscription_rule.resource_rules
        const rules = v.subscription_rule?.resource_rules ?? [];
        if (rules.length > 0 && resources.length === 0) {
          setResources(rules.map((r: any) => ({
            resource_type: r.resource_type ?? r.resource_code ?? 'USER',
            display_name: r.display_name || r.resource_type || 'Resource',
            included_quantity: Number(r.included_quantity) || 0,
            purchased_headroom: 0,
            active_quantity: Number(r.included_quantity) || 1,
            addon_purchase_rate: Number(r.addon_purchase_rate ?? r.extra_purchase_rate ?? 0),
            addon_renewal_rate: Number(r.addon_renewal_rate ?? r.renewal_rate ?? 0),
          })));
        }

        // Fetch HSN master to derive CGST/SGST/IGST rates
        const hsnCode = v.hsn;
        if (hsnCode) {
          try {
            const hsnRes = await apiClient.get(`/catalogue/hsn-reference/${hsnCode}`);
            const hsnData = hsnRes.data?.data;
            if (hsnData) {
              setHsnRecord(hsnData);
              const igst = Number(hsnData.igst ?? 18);
              // Standard: CGST = SGST = IGST / 2 (intra-state)
              // IGST used for inter-state; both stored for reference
              setCgstRate(igst / 2);
              setSgstRate(igst / 2);
              setIgstRate(igst);
            }
          } catch {
            // HSN not found in master — default to 18% GST
            setCgstRate(9);
            setSgstRate(9);
            setIgstRate(18);
          }
        }
      } catch (err) {
        console.error('Failed to fetch variant detail:', err);
      } finally {
        setVariantDetailLoading(false);
      }
    };

    fetchVariantDetail();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productVariantId, isEdit]);

  const handleSelectEditionVariant = useCallback((variantId: string, variant: any) => {
    setProductVariantId(variantId);
    if (variant.productId || variant.product_id) setProductId(variant.productId || variant.product_id);
    if (variant.name || variant.label) setSubscriptionName(variant.name || variant.label);
    // sale_price is preferred; variant detail will be fetched by the useEffect above
    if (variant.sale_price) setUnitPrice(Number(variant.sale_price));
    else if (variant.price) setUnitPrice(Number(variant.price));
    if (variant.subscription_rule?.base_renewal_price) {
      setRenewalPrice(Number(variant.subscription_rule.base_renewal_price));
    } else if (variant.sale_price) {
      setRenewalPrice(Number(variant.sale_price));
    }
    // Reset resources so the variant detail fetch can re-initialize from subscription_rule
    setResources([]);
    setVariantDetail(null);
    setHsnRecord(null);
  }, []);

  const handlePriceCalculated = useCallback((pricing: any) => {
    if (!pricing) return;
    // NOTE: Do NOT clobber unitPrice or renewalPrice here, as that reverts user custom rates!
    if (pricing.tax_rate) {
      const halfTax = Number(pricing.tax_rate) / 2;
      setCgstRate(prev => (prev === 0 ? halfTax : prev));
      setSgstRate(prev => (prev === 0 ? halfTax : prev));
      setIgstRate(prev => (prev === 0 ? Number(pricing.tax_rate) : prev));
    }
  }, []);

  const handleSave = async () => {
    if (isEdit) {
      try {
        setLoading(true);
        const payload: any = {
          customer_id: customerId,
          product_id: productId,
          product_variant_id: productVariantId,
          subscription_name: subscriptionName,
          license_number: licenseNumber,
          status: status,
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
            brand: brand || '',
            group: group || '',
            competitor: competitor || '',
            service_provider: serviceProvider || '',
            assigned_team: assignedTeam || ''
          }
        };

        if (resources && resources.length > 0) {
          payload.resources = resources.map(r => ({
            resource_type: r.resource_type,
            display_name: r.display_name,
            included_quantity: r.included_quantity,
            purchased_headroom: r.purchased_headroom,
            active_quantity: r.active_quantity,
            addon_purchase_rate: r.addon_purchase_rate,
            addon_renewal_rate: r.addon_renewal_rate
          }));
        }

        await apiClient.put(`/sales/subscriptions/${id}`, payload);
        showToast('Subscription updated successfully', 'success');
        navigate('/subscriptions');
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

    // Validate any added add-ons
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
        remarks: remarks || undefined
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
          addon_renewal_rate: r.addon_renewal_rate
        })),
        metadata: metadataPayload
      };

      const parentRes = await apiClient.post('/sales/subscriptions', parentPayload);
      const createdParent = parentRes.data?.data;
      const parentId = createdParent?.id || createdParent?.ID;

      // Create Child Add-ons linked to parentId
      if (addons.length > 0 && parentId) {
        await Promise.all(
          addons.map(a => {
            const addonPayload = {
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
                brand: brand || undefined
              }
            };
            return apiClient.post('/sales/subscriptions', addonPayload);
          })
        );
      }

      // Cleanly clear draft and reset form state upon successful submission
      handleClearDraft();
      handleClearForm();

      showToast(addons.length > 0 ? `Subscription with ${addons.length} Add-on(s) created successfully` : 'Subscription created successfully', 'success');
      navigate('/subscriptions');
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || err.response?.data?.message || 'Failed to save subscription';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = useCallback(() => {
    navigate('/subscriptions');
  }, [navigate]);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleDeleteConfirm = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await apiClient.delete(`/sales/subscriptions/${id}`);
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
    onSave: handleSave,
    onCancel: handleCancel
  });

  const props: SubscriptionFormProps = {
    isEdit,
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
    staffList,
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
    parentSubs,
    addons,
    handleAddAddon,
    handleRemoveAddon,
    handleUpdateAddon,
    handleGenerateAddonLicenseKey,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleSave,
    handleDelete: isEdit ? () => setIsDeleteModalOpen(true) : undefined,
    handleCancel,
    handleClearForm,
    resources,
    setResources,
    isRenewModalOpen,
    setIsRenewModalOpen,
    subscriptionData,
    handleSelectEditionVariant,
    handlePriceCalculated,
    currentStep,
    setCurrentStep,
    variantDetail,
    hsnRecord,
    onRefreshTeams: () => fetchTeams(true),
    onRefreshStaff: () => fetchStaffList(true),
    onRefreshSalesPerson: () => fetchSalesPersonList(true),
    loadingTeams,
    loadingStaff,
    loadingSalesPerson
  };

  return (
    <>
      {isDesktop ? <SubscriptionFormDesktop {...props} /> : <SubscriptionFormMobile {...props} />}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${subscriptionName}" (License: ${licenseNumber})? This action will soft-delete the subscription and remove it from all searches and listings.`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};
