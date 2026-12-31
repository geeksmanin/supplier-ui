import type React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  useToast,
  useFormKeyboardShortcuts,
  useFormDraft,
  SelectOption,
} from '@geeksman/core-ui';
import {
  fetchLocationTypes,
  fetchLocationById,
  fetchLocationsList,
  createLocation,
  updateLocation,
} from '../services/locationService';
import type { WarehouseFormData, WarehouseFormViewProps } from '../components/WarehouseFormPage.types';

const CHILD_TYPE_MAPPING: Record<string, string> = {
  wh: 'floor',
  warehouse: 'floor',
  floor: 'room',
  room: 'row',
  row: 'rack',
  rack: 'shelf',
  shelf: 'bin',
};

export function useWarehouseForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEdit = !!id;

  const [types, setTypes] = useState<SelectOption[]>([]);
  const [allLocations, setAllLocations] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const [searchParams] = useSearchParams();
  const parentIdParam = searchParams.get('parent_id');

  const [formData, setFormData] = useState<WarehouseFormData>({
    code: '',
    name: '',
    location_type_id: '',
    parent_id: null,
    is_active: true,
  });

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'warehouse-location-new',
    formData,
    isEdit,
    onRestore: (draftData) => {
      setFormData(draftData);
      showToast('Draft restored successfully', 'info');
    },
  });

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const typeRes = await fetchLocationTypes({ limit: 100 });
        let defaultTypeId = '';
        const rawTypes = typeRes.data?.data || [];
        if (rawTypes.length > 0) {
          const typeList = rawTypes.map((t: any) => ({ value: t.id, label: `${t.name} (${t.code})` }));
          setTypes(typeList);
          if (!isEdit) {
            defaultTypeId = typeList[0].value;
            if (parentIdParam) {
              try {
                const parentRes = await fetchLocationById(parentIdParam);
                const parentLoc = parentRes.data?.data;
                if (parentLoc) {
                  const parentType = rawTypes.find((t: any) => t.id === parentLoc.location_type_id);
                  if (parentType) {
                    const targetChildCode = CHILD_TYPE_MAPPING[parentType.code.toLowerCase()];
                    if (targetChildCode) {
                      const matchedChildType = rawTypes.find((t: any) => t.code.toLowerCase() === targetChildCode);
                      if (matchedChildType) {
                        defaultTypeId = matchedChildType.id;
                      }
                    }
                  }
                }
              } catch {
                // fallback to defaultTypeId
              }
            }
            setFormData((prev) => ({ ...prev, location_type_id: defaultTypeId }));
          }
        }
        const locItems = await fetchLocationsList({ limit: 1000 });
        if (Array.isArray(locItems)) {
          setAllLocations(locItems.map((l: any) => ({ value: l.id, label: `${l.name} (${l.code})` })));
        }
      } catch {
        // handled gracefully
      }
    };
    fetchMetadata();

    if (!isEdit && parentIdParam) {
      setFormData((prev) => ({ ...prev, parent_id: parentIdParam }));
    }
  }, [isEdit, parentIdParam]);

  useEffect(() => {
    if (!isEdit || !id) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await fetchLocationById(id);
        const item = res.data?.data;
        if (item) {
          setFormData({
            code: item.code,
            name: item.name,
            location_type_id: item.location_type_id,
            parent_id: item.parent_id,
            is_active: !!item.is_active,
          });
        }
      } catch {
        showToast('Failed to load location details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, isEdit, showToast]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleChange = useCallback((fields: Partial<WarehouseFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
    setIsDirty(true);
  }, []);

  const navigateBackToList = useCallback(() => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/location-tree?${currentParams.toString()}`);
  }, [navigate]);

  const handleCancel = useCallback(() => {
    if (isDirty) {
      setShowDiscardModal(true);
      return;
    }
    navigateBackToList();
  }, [isDirty, navigateBackToList]);

  const handleConfirmDiscard = useCallback(() => {
    setShowDiscardModal(false);
    setIsDirty(false);
    navigateBackToList();
  }, [navigateBackToList]);

  const handleSave = useCallback(async () => {
    if (!formData.code.trim() || !formData.name.trim() || !formData.location_type_id) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    try {
      let savedId = id;
      if (isEdit && id) {
        await updateLocation(id, formData);
        showToast('Location updated successfully', 'success');
      } else {
        const res = await createLocation(formData);
        savedId = res.data?.data?.id || 'new';
        showToast('Location registered successfully', 'success');
        handleClearDraft();
      }
      setIsDirty(false);
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', String(savedId));
      navigate(`/location-tree?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save location', 'error');
    }
  }, [formData, id, isEdit, showToast, handleClearDraft, navigate]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleSave();
    },
    [handleSave]
  );

  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: handleCancel,
  });

  const viewProps: WarehouseFormViewProps = {
    id,
    isEdit,
    loading,
    types,
    allLocations,
    formData,
    hasDraft,
    draftTime,
    onRestoreDraft: handleRestoreDraft,
    onDismissDraft: handleDismissDraft,
    onChange: handleChange,
    onCancel: handleCancel,
    onSubmit: handleSubmit,
    onSave: handleSave,
  };

  return {
    viewProps,
    showDiscardModal,
    setShowDiscardModal,
    handleConfirmDiscard,
  };
}
