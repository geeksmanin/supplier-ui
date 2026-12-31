import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useToast, useMediaQuery } from '@geeksman/core-ui';
import { useOrganisationForm, useOrganisations } from '@geeksman/contacts';
import { fetchLocationsList, useLocationTypes } from '@geeksman/locations';
import { useTenantApi } from '../../hooks/useTenantApi';
import type {
  BranchFormViewProps,
  BranchOperationsState,
  BranchOption,
  HolidayItem,
  LocationOption,
} from './BranchFormPage.types';
import {
  buildBranchPayload,
  buildOrgFormDesktopProps,
  computeBranchLocationOptions,
  resolveParentOrgAndBranch,
} from './branchFormMappers';

export function useBranchForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const parentBranchIdParam = searchParams.get('parent_branch_id') || '';
  const isEdit = !!id;
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { listBranches, getBranch, createBranch, updateBranch } = useTenantApi();
  const { createOrganisation, updateOrganisation } = useOrganisations({ autoFetch: false });
  const { listData: locationTypes, fetchList: fetchLocationTypes } = useLocationTypes();

  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [rawLocations, setRawLocations] = useState<any[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [availableBranches, setAvailableBranches] = useState<BranchOption[]>([]);
  const [linkedOrgId, setLinkedOrgId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('general');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayType, setNewHolidayType] = useState<'NATIONAL' | 'REGIONAL' | 'OPTIONAL'>('NATIONAL');

  const [operationsState, setOperationsState] = useState<BranchOperationsState>({
    parent_branch_id: parentBranchIdParam,
    default_location_id: '',
    storage_facility_id: '',
    default_sellable_location_id: '',
    default_qc_location_id: '',
    default_damaged_location_id: '',
    default_gate_location_id: '',
    default_reserved_location_id: '',
    order_prefix_override: '',
    invoice_prefix_override: '',
    allowed_modules: 'sales,contacts,hr,catalogue,inventory',
    holiday_calendar: '[]',
  });

  const handleUnifiedSave = async (orgPayload: any) => {
    try {
      setSaving(true);
      let branchCode = (orgPayload.code || '').trim().toUpperCase();
      const branchName = (orgPayload.name || '').trim();
      const autoGenerate = Boolean(orgPayload.auto_generate_code);

      if (!branchCode && !autoGenerate) {
        showToast('Branch code is required', 'error');
        return;
      }
      if (!branchName) {
        showToast('Branch name is required', 'error');
        return;
      }

      const { effectiveParentBranchId, parentOrgId } = resolveParentOrgAndBranch(
        branchCode,
        operationsState,
        orgForm.parentCompany,
        availableBranches
      );

      let resolvedOrgId = linkedOrgId;
      const enrichedOrgPayload = {
        ...orgPayload,
        code: branchCode || undefined,
        auto_generate_code: autoGenerate,
        name: branchName,
        organisation_type: 'BRANCH',
        assigned_branch_code: branchCode || undefined,
        parent_organisation_id: parentOrgId || undefined,
      };

      if (resolvedOrgId) {
        try {
          const updatedOrg = await updateOrganisation(resolvedOrgId, enrichedOrgPayload);
          if (!branchCode && updatedOrg?.code) branchCode = updatedOrg.code.trim().toUpperCase();
        } catch {
          // Proceed with branch update even if backing organisation update fails
        }
      } else {
        try {
          const createdOrg = await createOrganisation(enrichedOrgPayload);
          if (createdOrg?.id) {
            resolvedOrgId = createdOrg.id;
            setLinkedOrgId(resolvedOrgId);
            if (!branchCode && createdOrg.code) branchCode = createdOrg.code.trim().toUpperCase();
          }
        } catch {
          // Proceed with branch creation even if backing organisation creation fails
        }
      }

      if (!branchCode) {
        const cleanName = branchName.replace(/[^A-Za-z0-9]/g, '').substring(0, 4).toUpperCase() || 'BR';
        branchCode = `${cleanName}-${Date.now().toString().slice(-4)}`;
      }

      const branchPayload = buildBranchPayload(
        branchCode,
        branchName,
        effectiveParentBranchId,
        resolvedOrgId,
        operationsState,
        orgPayload
      );

      if (isEdit && id) {
        await updateBranch(id, branchPayload);
        showToast('Branch updated successfully', 'success');
      } else {
        await createBranch(branchPayload);
        showToast('Branch created successfully', 'success');
      }

      setIsDirty(false);
      navigate('/settings/branches');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save branch', 'error');
    } finally {
      setSaving(false);
    }
  };

  const orgForm = useOrganisationForm({
    fixedType: 'BRANCH',
    formKey: 'tenant-branch-form-draft',
    isEdit,
    id: linkedOrgId || undefined,
    onSave: handleUnifiedSave,
  });

  const fetchLocations = useCallback(async () => {
    try {
      setLoadingLocations(true);
      const [items] = await Promise.all([
        fetchLocationsList({ limit: 500 }),
        fetchLocationTypes(1, 500).catch(() => undefined),
      ]);
      setRawLocations(items || []);
    } finally {
      setLoadingLocations(false);
    }
  }, [fetchLocationTypes]);

  const warehouseLocations: LocationOption[] = useMemo(() => {
    const typeMap = new Map<string, any>(locationTypes.map((t) => [t.id, t]));
    return rawLocations.map((l: any) => {
      const lt = typeMap.get(l.location_type_id);
      return {
        id: l.id,
        code: l.code,
        name: l.name,
        parent_id: l.parent_id,
        location_type_id: l.location_type_id,
        role: l.role || lt?.role,
        is_sellable: l.is_sellable !== undefined ? l.is_sellable : lt?.is_sellable,
        tier: l.tier !== undefined ? l.tier : lt?.tier,
      };
    });
  }, [rawLocations, locationTypes]);

  const fetchBranches = useCallback(async () => {
    try {
      const items = await listBranches();
      setAvailableBranches(
        items
          .filter((b: any) => !id || b.id !== id)
          .map((b: any) => ({
            id: b.id,
            code: b.code,
            name: b.name,
            organisation_id: b.organisation_id,
            is_head_office: b.is_head_office,
          }))
      );
    } catch {
      // Ignore branch list fetch error
    }
  }, [id, listBranches]);

  const fetchBranchDetails = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getBranch(id);
      if (data) {
        if (data.code) orgForm.setCode(data.code);
        if (data.name) orgForm.setName(data.name);
        if (data.organisation_id) setLinkedOrgId(data.organisation_id);
        setOperationsState({
          parent_branch_id: data.parent_branch_id || '',
          default_location_id: data.default_location_id || '',
          storage_facility_id: data.storage_facility_id || '',
          default_sellable_location_id: data.default_sellable_location_id || '',
          default_qc_location_id: data.default_qc_location_id || '',
          default_damaged_location_id: data.default_damaged_location_id || '',
          default_gate_location_id: data.default_gate_location_id || '',
          default_reserved_location_id: data.default_reserved_location_id || '',
          order_prefix_override: data.order_prefix_override || '',
          invoice_prefix_override: data.invoice_prefix_override || '',
          allowed_modules: data.allowed_modules || 'sales,contacts,hr,catalogue,inventory',
          holiday_calendar:
            typeof data.holiday_calendar === 'string'
              ? data.holiday_calendar
              : JSON.stringify(data.holiday_calendar || []),
        });
      }
    } catch {
      showToast('Failed to load branch details', 'error');
    }
  }, [getBranch, id, showToast]);

  useEffect(() => {
    fetchLocations();
    fetchBranches();
    if (isEdit) fetchBranchDetails();
  }, [isEdit, fetchLocations, fetchBranches, fetchBranchDetails]);

  useEffect(() => {
    if (!orgForm.parentCompany || orgForm.parentCompany === 'Primary') return;
    const matchingBranch = availableBranches.find(
      (b) => b.name === orgForm.parentCompany || b.code === orgForm.parentCompany
    );
    if (matchingBranch && matchingBranch.id !== operationsState.parent_branch_id) {
      setOperationsState((prev) => ({ ...prev, parent_branch_id: matchingBranch.id }));
    }
  }, [orgForm.parentCompany, availableBranches, operationsState.parent_branch_id]);

  useEffect(() => {
    if (!operationsState.parent_branch_id) return;
    const matchingBranch = availableBranches.find((b) => b.id === operationsState.parent_branch_id);
    if (matchingBranch && orgForm.parentCompany !== matchingBranch.name) {
      orgForm.setParentCompany(matchingBranch.name);
    }
  }, [operationsState.parent_branch_id, availableBranches, orgForm.parentCompany, orgForm.setParentCompany]);

  const handleCancel = useCallback(() => {
    if (isDirty) setShowCancelConfirm(true);
    else navigate('/settings/branches');
  }, [isDirty, navigate]);

  const confirmDiscardAndLeave = useCallback(() => {
    setShowCancelConfirm(false);
    setIsDirty(false);
    navigate('/settings/branches');
  }, [navigate]);

  const updateOpField = useCallback((field: keyof BranchOperationsState, value: any) => {
    setOperationsState((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  }, []);

  const holidays: HolidayItem[] = useMemo(() => {
    try {
      return operationsState.holiday_calendar ? JSON.parse(operationsState.holiday_calendar) : [];
    } catch {
      return [];
    }
  }, [operationsState.holiday_calendar]);

  const handleAddHoliday = useCallback(() => {
    if (!newHolidayDate || !newHolidayName.trim()) return;
    const item: HolidayItem = { id: String(Date.now()), date: newHolidayDate, name: newHolidayName.trim(), type: newHolidayType };
    updateOpField('holiday_calendar', JSON.stringify([...holidays, item]));
    setNewHolidayDate('');
    setNewHolidayName('');
  }, [holidays, newHolidayDate, newHolidayName, newHolidayType, updateOpField]);

  const handleRemoveHoliday = useCallback(
    (index: number) => updateOpField('holiday_calendar', JSON.stringify(holidays.filter((_, i) => i !== index))),
    [holidays, updateOpField]
  );

  const locationOptions = useMemo(
    () => computeBranchLocationOptions(warehouseLocations, operationsState.storage_facility_id),
    [operationsState.storage_facility_id, warehouseLocations]
  );

  const handleAutoDetectAreas = useCallback(
    (facilityId: string) => {
      if (!facilityId) return;
      const children = warehouseLocations.filter((loc) => loc.parent_id === facilityId);
      if (children.length === 0) return;

      const sellable = children.find((loc) => loc.role === 'SELLABLE_STORAGE' || loc.is_sellable === true);
      const qc = children.find((loc) => loc.role === 'QC_INSPECTION');
      const damaged = children.find((loc) => loc.role === 'DAMAGED_SCRAP');
      const gate = children.find((loc) => loc.role === 'GATE_ENTRY');
      const reserved = children.find(
        (loc) => loc.role === 'RESERVED_STORAGE' || (loc.code && loc.code.toUpperCase().includes('RESERVED'))
      );

      setOperationsState((prev) => ({
        ...prev,
        storage_facility_id: facilityId,
        default_location_id: prev.default_location_id || facilityId,
        default_sellable_location_id: sellable ? sellable.id : prev.default_sellable_location_id,
        default_qc_location_id: qc ? qc.id : prev.default_qc_location_id,
        default_damaged_location_id: damaged ? damaged.id : prev.default_damaged_location_id,
        default_gate_location_id: gate ? gate.id : prev.default_gate_location_id,
        default_reserved_location_id: reserved ? reserved.id : prev.default_reserved_location_id,
      }));
      setIsDirty(true);
    },
    [warehouseLocations]
  );

  const orgFormProps = buildOrgFormDesktopProps(orgForm, isEdit, saving, handleUnifiedSave, handleCancel);

  const viewProps: BranchFormViewProps = {
    orgFormProps,
    operationsState,
    updateOpField,
    warehouseLocations,
    loadingLocations,
    availableBranches,
    activeTab,
    setActiveTab,
    holidays,
    newHolidayDate,
    setNewHolidayDate,
    newHolidayName,
    setNewHolidayName,
    newHolidayType,
    setNewHolidayType,
    handleAddHoliday,
    handleRemoveHoliday,
    ...locationOptions,
    handleAutoDetectAreas,
  };

  return { isDesktop, viewProps, showCancelConfirm, setShowCancelConfirm, confirmDiscardAndLeave };
}
