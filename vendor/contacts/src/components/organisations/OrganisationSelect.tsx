import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SearchableEntitySelect, useIsTabActive } from '@geeksman/core-ui';
import { Organisation, OrganisationBaseFilter } from './types';
import { useOrganisations } from './useOrganisationsView';
import {
  formatOrganisationLocation,
  getOrganisationPrimaryContact,
  CREATE_NEW_ORG_ID,
} from './organisationSelect.helpers';
import { OrganisationPreviewCard } from './OrganisationPreviewCard';
import { OrganisationOptionRow } from './OrganisationOptionRow';
import { QuickOrganisationModal } from '../quick-organisation/QuickOrganisationModal';
import { QuickOrganisationFieldConfig } from '../quick-organisation/QuickOrganisationModal.types';
import { useOrganisationSelectSync } from '../../hooks/useOrganisationSelectSync';

export {
  formatOrganisationLocation,
  getOrganisationPrimaryContact,
  CREATE_NEW_ORG_ID,
} from './organisationSelect.helpers';
export { OrganisationPreviewCard } from './OrganisationPreviewCard';
export { OrganisationOptionRow } from './OrganisationOptionRow';

export interface OrganisationSelectProps {
  /** Selected organisation ID (single) or array of IDs (multi) */
  value: string | string[];
  /** Callback when selection changes */
  onChange: (value: any, organisation?: Organisation | Organisation[] | null) => void;
  /** Multi-select mode */
  multi?: boolean;
  /** Base scoping filter (parentOnly, childOnly, parentId, organisationType, status, etc.) */
  baseFilter?: OrganisationBaseFilter;
  /** Preloaded organisation if known upfront */
  selectedOrganisation?: Organisation | null;
  /** Visual variant: 'form' (shows preview card) or 'filter' (compact toolbar picker) */
  variant?: 'form' | 'filter';
  /** Show the compact preview card below the input (optional, defaults to false) */
  showPreview?: boolean;
  /** Show a link to the organisation profile in the preview card (defaults to true) */
  showProfileLink?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required field */
  required?: boolean;
  /** Clearable */
  clearable?: boolean;
  /** Custom trigger style */
  style?: React.CSSProperties;
  /** Custom preview box style */
  previewStyle?: React.CSSProperties;
  /** Custom dropdown style */
  dropdownStyle?: React.CSSProperties;
  /** Callback to create a new organisation (if omitted and allowCreate is true, opens QuickOrganisationModal or navigates) */
  onCreateNew?: (searchTerm: string) => void;
  /** How to handle + Create when onCreateNew is omitted (defaults to 'modal') */
  createMode?: 'modal' | 'navigate';
  /** Optional field configuration for the built-in QuickOrganisationModal */
  quickCreateFieldConfig?: QuickOrganisationFieldConfig;
  /** Optional preset for the built-in QuickOrganisationModal ('invoice-b2b' | 'minimal') */
  quickCreatePreset?: string;
  /** Enable quick creation on selection (defaults to true) */
  allowCreate?: boolean;
  /** Custom create new button text */
  createNewText?: string | ((searchTerm: string) => string);
  /** Show quick create '+' trigger button inside the select input (defaults to true) */
  showCreateButton?: boolean;
}

export const OrganisationSelect: React.FC<OrganisationSelectProps> = ({
  value,
  onChange,
  multi = false,
  baseFilter,
  selectedOrganisation,
  variant = 'form',
  showPreview = false,
  showProfileLink = true,
  placeholder = 'Select Organisation...',
  disabled = false,
  required = false,
  clearable = true,
  style,
  previewStyle,
  dropdownStyle,
  onCreateNew,
  createMode = 'modal',
  quickCreateFieldConfig,
  quickCreatePreset = 'invoice-b2b',
  allowCreate = true,
  createNewText,
  showCreateButton = true,
}) => {
  let navigate: ReturnType<typeof useNavigate> | null = null;
  try {
    navigate = useNavigate();
  } catch {
    navigate = null;
  }

  const isTabActive = useIsTabActive();
  const lastSearchTermRef = useRef('');
  const lastProcessedIdRef = useRef<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickModalSeedName, setQuickModalSeedName] = useState('');
  const quickModalInitialValues = useMemo(
    () => ({ name: quickModalSeedName }),
    [quickModalSeedName]
  );
  const quickModalLockedContext = useMemo(
    () => ({ role: baseFilter?.organisationType || 'customer' }),
    [baseFilter?.organisationType]
  );

  const { searchOrganisations, getOrganisationById, refresh } = useOrganisations({
    baseFilter,
    autoFetch: true,
  });

  const [activeOrg, setActiveOrg] = useState<Organisation | null>(selectedOrganisation || null);

  const orgType = (baseFilter?.organisationType || '').toLowerCase();
  const isSupplier = orgType === 'supplier' || orgType === 'vendor';
  const isCustomer = orgType === 'customer';
  const defaultCreateText = isSupplier
    ? 'Create Supplier'
    : isCustomer
    ? 'Create Customer'
    : 'Create Organisation';
  const resolvedCreateText = createNewText || defaultCreateText;

  // Determine whether an organisation matches the target filter role
  const matchesFilterRole = useCallback(
    (org: any): boolean => {
      const filterRole = (baseFilter?.organisationType || '').trim().toLowerCase();
      if (!filterRole) return true;

      const typeStr = (
        org?.organisation_type ||
        org?.organisation_type_name ||
        org?.organisation_type_id ||
        org?.type ||
        ''
      ).trim().toLowerCase();

      if (!typeStr) return true;

      if (filterRole === 'supplier' || filterRole === 'vendor') {
        return (
          typeStr.includes('supplier') ||
          typeStr.includes('vendor') ||
          typeStr === 'supplier_vendor' ||
          typeStr === 'supplier/vendor'
        );
      }

      if (filterRole === 'customer') {
        return typeStr.includes('customer');
      }

      return typeStr.includes(filterRole) || filterRole.includes(typeStr);
    },
    [baseFilter?.organisationType]
  );

  // Open full creation form in an in-app tab
  const handleTriggerCreate = useCallback(
    (term: string) => {
      if (onCreateNew) {
        onCreateNew(term);
        return;
      }
      if (createMode === 'modal') {
        setQuickModalSeedName((term || '').trim());
        setQuickModalOpen(true);
        return;
      }
      const role = (baseFilter?.organisationType || 'supplier').toUpperCase();
      const query = new URLSearchParams();
      query.set('role', role);
      if (term && term.trim()) {
        query.set('name', term.trim());
      }
      const targetPath = `/contacts-organisations/new?${query.toString()}`;
      if (navigate) {
        navigate(targetPath);
      } else if (typeof window !== 'undefined') {
        window.location.hash = `#${targetPath}`;
      }
    },
    [onCreateNew, createMode, baseFilter?.organisationType, navigate]
  );

  // Manual refresh callback that busts SearchableEntitySelect cache
  const handleRefresh = useCallback(async () => {
    await refresh();
    setRefreshKey((k) => k + 1);
  }, [refresh]);

  // Handle change wrapper to keep activeOrg in sync and intercept create action row
  const handleChange = useCallback(
    (newVal: any, entity?: Organisation | Organisation[] | null) => {
      const isCreateSelected =
        newVal === CREATE_NEW_ORG_ID ||
        (entity as any)?.id === CREATE_NEW_ORG_ID ||
        (Array.isArray(entity) && entity.some((e: any) => e?.id === CREATE_NEW_ORG_ID));

      if (isCreateSelected) {
        handleTriggerCreate(lastSearchTermRef.current);
        return;
      }

      if (!multi && entity && !Array.isArray(entity)) {
        setActiveOrg(entity);
      } else if (!newVal || (Array.isArray(newVal) && newVal.length === 0)) {
        setActiveOrg(null);
      }
      onChange(newVal, entity);
    },
    [multi, onChange, handleTriggerCreate]
  );

  // Fetch entities with "+ Create" row appended to dropdown options
  const handleFetchEntities = useCallback(
    async (query: string): Promise<Organisation[]> => {
      lastSearchTermRef.current = query || '';
      const results = await searchOrganisations(query);
      if (allowCreate) {
        const trimmed = (query || '').trim();
        const createLabel = trimmed
          ? `${typeof resolvedCreateText === 'function' ? resolvedCreateText(trimmed) : resolvedCreateText} "${trimmed}"`
          : `${typeof resolvedCreateText === 'function' ? resolvedCreateText('') : resolvedCreateText}`;
        const createOption: Organisation = {
          id: CREATE_NEW_ORG_ID,
          name: createLabel,
          organisation_type: baseFilter?.organisationType || 'supplier',
          _isCreateOption: true,
        } as any;
        return [...results, createOption];
      }
      return results;
    },
    [allowCreate, resolvedCreateText, baseFilter?.organisationType, searchOrganisations]
  );

  // If a single value is selected and we don't have the object yet, fetch it
  useEffect(() => {
    if (!multi && value && typeof value === 'string' && value.trim() && value !== CREATE_NEW_ORG_ID) {
      if (!activeOrg || activeOrg.id !== value) {
        if (selectedOrganisation && selectedOrganisation.id === value) {
          setActiveOrg(selectedOrganisation);
        } else {
          getOrganisationById(value).then((org) => {
            if (org) setActiveOrg(org);
          });
        }
      }
    } else if (!value) {
      setActiveOrg(null);
    }
  }, [value, multi, activeOrg, selectedOrganisation, getOrganisationById]);

  // Auto-select newly created organisation received from in-app or cross-tab creation
  const handleExternalOrganisationCreated = useCallback(
    async (createdData: any) => {
      if (!createdData?.id) return;
      await refresh();
      setRefreshKey((k) => k + 1);

      const fullOrg = await getOrganisationById(createdData.id);
      const targetOrg = fullOrg || {
        ...createdData,
        id: String(createdData.id),
        name: createdData.name || createdData.display_name || '',
        status: 'Active',
        is_active: true,
      };

      if (matchesFilterRole(targetOrg)) {
        handleChange(targetOrg.id, targetOrg);
      }
    },
    [getOrganisationById, handleChange, matchesFilterRole, refresh]
  );

  useOrganisationSelectSync({
    isTabActive,
    onOrganisationCreated: handleExternalOrganisationCreated,
  });

  // Additional tokens for fuzzy match
  const getSearchTokens = useCallback((org: Organisation): string[] => {
    const tokens: string[] = [];
    if (org.code) tokens.push(org.code);
    if (org.internal_code) tokens.push(org.internal_code);
    if (org.tax_number) tokens.push(org.tax_number);
    if (org.primary_contact_name) tokens.push(org.primary_contact_name);
    if (org.primary_contact_phone) tokens.push(org.primary_contact_phone);
    const loc = formatOrganisationLocation(org);
    if (loc) tokens.push(loc);
    return tokens;
  }, []);

  const handleQuickCreated = useCallback(
    async (created: Organisation) => {
      if (!created) return;
      if (!multi) {
        setActiveOrg(created);
        onChange(created.id, created);
      } else {
        const currentIds = Array.isArray(value) ? value : [];
        onChange([...currentIds, created.id], [created]);
      }
      await refresh();
      setRefreshKey((k) => k + 1);
    },
    [multi, value, onChange, refresh]
  );

  return (
    <>
      <SearchableEntitySelect<Organisation>
        key={refreshKey}
        value={value}
        onChange={handleChange}
        multi={multi}
        fetchEntities={handleFetchEntities}
        selectedEntity={activeOrg}
        getEntityId={(org) => org.id}
        getEntityLabel={(org) => org.name}
        getEntitySearchTokens={getSearchTokens}
        placeholder={placeholder}
        variant={variant}
        disabled={disabled}
        required={required}
        clearable={clearable}
        style={style}
        previewStyle={previewStyle}
        dropdownStyle={dropdownStyle}
        renderOption={(org, isSelected) => (
          <OrganisationOptionRow organisation={org} isSelected={isSelected} />
        )}
        renderPreview={
          showPreview
            ? (org, onClear) => (
                <OrganisationPreviewCard
                  organisation={org}
                  onClear={onClear}
                  showProfileLink={showProfileLink}
                  clearable={clearable}
                  disabled={disabled}
                  previewStyle={previewStyle}
                />
              )
            : undefined
        }
        createNewText={resolvedCreateText}
        onRefresh={handleRefresh}
        leftIcon={<Building2 size={15} style={{ color: '#64748b' }} />}
        rightElement={
          allowCreate && showCreateButton && !disabled ? (
            <button
              type="button"
              data-testid="quick-create-org-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleTriggerCreate('');
              }}
              title={
                typeof resolvedCreateText === 'string'
                  ? resolvedCreateText
                  : 'Create New'
              }
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#2563eb',
                padding: '2px 4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
              }}
            >
              <Plus size={14} />
            </button>
          ) : undefined
        }
      />
      {quickModalOpen && (
        <QuickOrganisationModal
          key={`quick-org-${quickModalSeedName || 'new'}`}
          isOpen={quickModalOpen}
          onClose={() => setQuickModalOpen(false)}
          initialValues={quickModalInitialValues}
          lockedContext={quickModalLockedContext}
          fieldConfig={quickCreateFieldConfig}
          preset={quickCreatePreset}
          onSuccess={handleQuickCreated}
        />
      )}
    </>
  );
};
