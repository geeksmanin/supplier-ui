import { useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_TASK_TAGS,
  getTaskTags,
  saveTaskTags,
  TASK_TAG_COLOR_PALETTE,
  TaskTag,
} from '../../utils/taskTagsStore';
import type { TaskTagsApiClient } from '../staff/StaffTaskAgentView.types';

const OWNER_ENTITY_TASK_AGENT_TAG = 'task_agent_tag';

export function useTaskTags(tagsClient?: TaskTagsApiClient) {
  const [availableTags, setAvailableTags] = useState<TaskTag[]>(() => getTaskTags());

  const fetchBackendTags = useCallback(async () => {
    if (!tagsClient) return;
    try {
      const rows = await tagsClient.list(OWNER_ENTITY_TASK_AGENT_TAG, 100);
      if (rows.length > 0) {
        const mapped: TaskTag[] = rows.map((r: any) => ({
          id: String(r.id),
          name: String(r.name || '').toUpperCase(),
          color: r.color || TASK_TAG_COLOR_PALETTE[0],
        }));
        setAvailableTags(mapped);
        saveTaskTags(mapped);
        return;
      }

      const seeded: TaskTag[] = [];
      for (const def of DEFAULT_TASK_TAGS) {
        try {
          const item = await tagsClient.create({
            name: def.name,
            owner_entity: OWNER_ENTITY_TASK_AGENT_TAG,
            owner_id: '0',
            color: def.color,
            is_active: true,
          });
          if (item?.id) {
            seeded.push({
              id: String(item.id),
              name: String(item.name || def.name).toUpperCase(),
              color: item.color || def.color,
            });
          }
        } catch {
          // Ignore individual seed errors
        }
      }
      if (seeded.length > 0) {
        setAvailableTags(seeded);
        saveTaskTags(seeded);
      }
    } catch {
      // Offline / unauthenticated fallback keeps cached localStorage tags
    }
  }, [tagsClient]);

  useEffect(() => {
    fetchBackendTags();
  }, [fetchBackendTags]);

  const createTag = useCallback(
    async (name: string, color: string) => {
      const cleanName = name.trim().toUpperCase();
      if (!cleanName) return;
      const chosenColor = color || TASK_TAG_COLOR_PALETTE[0];
      const tempId = `tag-${Date.now()}`;
      setAvailableTags((prev) => {
        const existing = prev.find((t) => t.name.toUpperCase() === cleanName);
        const next = existing
          ? prev.map((t) => (t.id === existing.id ? { ...t, color: chosenColor } : t))
          : [...prev, { id: tempId, name: cleanName, color: chosenColor }];
        saveTaskTags(next);
        return next;
      });

      if (!tagsClient) return;
      try {
        const created = await tagsClient.create({
          name: cleanName,
          owner_entity: OWNER_ENTITY_TASK_AGENT_TAG,
          owner_id: '0',
          color: chosenColor,
          is_active: true,
        });
        if (created?.id) {
          const realId = String(created.id);
          setAvailableTags((prev) => {
            const next = prev.map((t) => (t.id === tempId ? { ...t, id: realId } : t));
            saveTaskTags(next);
            return next;
          });
        }
      } catch {
        // Keep optimistic cached tag if offline
      }
    },
    [tagsClient]
  );

  const updateTagColor = useCallback(
    async (id: string, color: string) => {
      setAvailableTags((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...t, color } : t));
        saveTaskTags(next);
        return next;
      });
      if (tagsClient && /^\d+$/.test(id)) {
        try {
          await tagsClient.updateColor(id, color);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [tagsClient]
  );

  const deleteTag = useCallback(
    async (id: string) => {
      setAvailableTags((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveTaskTags(next);
        return next;
      });
      if (tagsClient && /^\d+$/.test(id)) {
        try {
          await tagsClient.remove(id);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [tagsClient]
  );

  return {
    availableTags,
    createTag,
    updateTagColor,
    deleteTag,
  };
}
