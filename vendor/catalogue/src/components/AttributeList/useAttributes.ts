import { useState, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import {
  useAttributesRepo,
  AttributeItem,
  AttributeValueItem,
  PaginatedValuesResult,
} from '../../hooks/useAttributesRepo';

export type { AttributeItem, AttributeValueItem, PaginatedValuesResult };

export const useAttributes = () => {
  const { showToast } = useToast();
  const repo = useAttributesRepo();
  const [attributes, setAttributes] = useState<AttributeItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAttributes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await repo.listAttributes();
      setAttributes(data);
    } catch (err) {
      console.error('Failed to fetch attributes', err);
    } finally {
      setLoading(false);
    }
  }, [repo]);

  const fetchAttributeValues = useCallback(
    async (attributeId: string | number, page = 1, limit = 50, search = ''): Promise<PaginatedValuesResult> => {
      return repo.listAttributeValues(attributeId, page, limit, search);
    },
    [repo]
  );

  const saveAttribute = useCallback(
    async (
      editingId: string | number | null,
      payload: {
        name: string;
        description: string;
        parent_attribute_id: string | null;
        parent_value_id?: string | null;
        values?: string[];
      }
    ): Promise<boolean> => {
      try {
        if (editingId) {
          await repo.updateAttribute(editingId, {
            name: payload.name,
            description: payload.description,
            parent_attribute_id: payload.parent_attribute_id,
          });
          showToast('Attribute updated successfully', 'success');
        } else {
          await repo.createAttribute(payload);
          showToast('Attribute created successfully', 'success');
        }
        await fetchAttributes();
        return true;
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to save attribute', 'error');
        return false;
      }
    },
    [fetchAttributes, repo, showToast]
  );

  const deleteAttribute = useCallback(
    async (id: string | number): Promise<boolean> => {
      try {
        await repo.removeAttribute(id);
        showToast('Attribute deleted successfully', 'success');
        await fetchAttributes();
        return true;
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to delete attribute', 'error');
        return false;
      }
    },
    [fetchAttributes, repo, showToast]
  );

  const addAttributeValues = useCallback(
    async (attributeId: string | number, rawValue: string, parentValueId: string | null = null): Promise<boolean> => {
      const items = rawValue
        .split(',')
        .map((v) => v.trim())
        .filter((v) => v.length > 0);
      if (items.length === 0) return false;

      try {
        for (const item of items) {
          await repo.createAttributeValue({
            attribute_id: String(attributeId),
            value: item,
            parent_value_id: parentValueId || null,
          });
        }
        showToast(items.length > 1 ? `${items.length} values added successfully` : 'Attribute value added', 'success');
        await fetchAttributes();
        return true;
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to add value', 'error');
        return false;
      }
    },
    [fetchAttributes, repo, showToast]
  );

  const deleteAttributeValue = useCallback(
    async (id: string | number): Promise<boolean> => {
      try {
        await repo.removeAttributeValue(id);
        showToast('Value deleted', 'success');
        await fetchAttributes();
        return true;
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to delete value', 'error');
        return false;
      }
    },
    [fetchAttributes, repo, showToast]
  );

  return {
    attributes,
    loading,
    fetchAttributes,
    fetchAttributeValues,
    saveAttribute,
    deleteAttribute,
    addAttributeValues,
    deleteAttributeValue,
  };
};
