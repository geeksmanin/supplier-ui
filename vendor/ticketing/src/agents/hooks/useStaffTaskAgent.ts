import { useState, useEffect, useCallback, useMemo } from 'react';
import { getCurrentUser, uploadMediaFile, useToast } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchTicketsPage, invalidateTicketsCache, useStaffTicketing } from './useStaffTicketing';
import {
  ParsedIncomingStockTask,
  ParsedTaskItem,
  parseIncomingStockTaskMessage,
} from '../../utils/incomingStockParser';
import { formatParsedStockUpdateMessage } from '../../components/IncomingStockTaskCard';
import type { TaskTag } from '../../utils/taskTagsStore';
import { getCachedTasksFromSQLite, upsertTasksToSQLite, deleteTicketThreadFromSQLite } from '../../utils/ticketingLocalDB';

export type TaskColorState = 'slate' | 'blue' | 'amber' | 'emerald' | 'teal';

export interface TaskTicketItem extends ParsedTaskItem {
  images?: { url: string }[];
  notes?: string;
  checked_at?: string;
}

export interface TaskOperationalItemChange {
  id: string;
  item_name: string;
  item_code?: string;
  location?: string;
  expected_qty: number;
  completed_qty: number;
  unit: string;
  is_completed: boolean;
  repack_instruction?: string;
  batch_spec?: string;
  checked_by_name?: string;
  checked_at?: string;
}

export interface TaskOperationalCardData {
  kind: 'task_checklist_initial' | 'task_checklist_update';
  ref_no?: string;
  rec_at?: string;
  date_str?: string;
  started_time?: string;
  checked_by?: string;
  done_count: number;
  total_count: number;
  changed_count?: number;
  changes?: TaskOperationalItemChange[];
  box_tray_note?: string;
}

export interface TaskUpdateEntry {
  id: string;
  text: string;
  images?: { url: string }[];
  author?: string;
  created_at: string;
  card?: TaskOperationalCardData;
}

export interface TaskTicketMetadata {
  ref_no?: string;
  date_str?: string;
  rec_at?: string;
  checked_by?: string;
  verified_by?: string;
  verified_at?: string;
  box_tray_note?: string;
  items?: TaskTicketItem[];
  updates?: TaskUpdateEntry[];
  tags?: TaskTag[];
  [key: string]: any;
}

export interface TaskTicket {
  id: string;
  title: string;
  description?: string;
  status: string;
  ticket_type: string;
  assigned_staff_id?: string;
  assigned_to?: { id?: string; name?: string };
  created_by?: string;
  images?: { url: string }[];
  metadata?: TaskTicketMetadata;
  business_code?: string;
  created_at?: string;
  updated_at?: string;
}

export type TaskFilterKey = 'all' | 'open' | 'in_progress' | 'short' | 'done' | 'checked';

export function normalizeTaskTicket(raw: any): TaskTicket {
  let meta = raw?.metadata;
  if (typeof meta === 'string') {
    try {
      meta = JSON.parse(meta);
    } catch {
      meta = {};
    }
  }
  return {
    ...raw,
    metadata: meta && typeof meta === 'object' ? meta : {},
  };
}

export function computeTaskProgress(task: TaskTicket): {
  total: number;
  done: number;
  short: number;
  colorState: TaskColorState;
  label: string;
} {
  const items = Array.isArray(task.metadata?.items) ? task.metadata!.items! : [];
  const total = items.length;
  const done = items.filter((i) => i.is_completed).length;
  const short = items.filter(
    (i) => i.is_completed && i.expected_qty > 0 && i.completed_qty !== i.expected_qty
  ).length;

  if (task.status === 'resolved' || task.status === 'closed' || task.metadata?.verified_by) {
    return { total, done, short, colorState: 'teal', label: 'CHECKED' };
  }
  if (short > 0) {
    return { total, done, short, colorState: 'amber', label: `${short} Short` };
  }
  if (total > 0 && done === total) {
    return { total, done, short, colorState: 'emerald', label: 'Done' };
  }
  if (done > 0 || task.status === 'in_progress') {
    return { total, done, short, colorState: 'blue', label: total > 0 ? `${done}/${total}` : 'In Progress' };
  }
  return { total, done, short, colorState: 'slate', label: total > 0 ? `0/${total}` : 'Open' };
}

export function useStaffTaskAgent() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<TaskTicket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<TaskFilterKey>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>('ALL');

  const currentUser = getCurrentUser();
  const { updateTicket } = useStaffTicketing();

  const fetchTasks = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    try {
      if (forceRefresh) {
        invalidateTicketsCache();
      }
      const { items } = await fetchTicketsPage(1, 100, { ticket_type: 'task' });
      const normalized = (items || []).map(normalizeTaskTicket);
      setTasks(normalized);
      upsertTasksToSQLite(normalized, true).catch(() => { });
    } catch (err) {
      console.error('[useStaffTaskAgent] Failed to load tasks:', err);
      const cached = await getCachedTasksFromSQLite('ALL', '').catch(() => []);
      if (cached.length > 0) {
        setTasks(cached.map(normalizeTaskTicket));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCachedTasksFromSQLite('ALL', '')
      .then((cached) => {
        if (cached.length > 0) {
          setTasks((prev) => (prev.length === 0 ? cached.map(normalizeTaskTicket) : prev));
        }
      })
      .catch(() => { });
    fetchTasks();
  }, [fetchTasks]);

  // Scoped UI event subscriptions: Task Agent filters strictly to task events
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTaskEvent = (detail: any) => {
      const et = String(detail?.entity_type || '').toLowerCase();
      const tt = String(detail?.ticket_type || '').toLowerCase();
      return et === 'task' || tt === 'task';
    };

    const handleTaskThreadChanged = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!isTaskEvent(detail)) return;
      invalidateTicketsCache();
      fetchTasks();
      if (detail?.title) {
        const msg = detail?.action === 'create'
          ? `New Task: ${detail.title}`
          : `Task Updated: ${detail.title}`;
        showToast(msg, 'info');
      }
    };

    const handleTaskThreadDeleted = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!isTaskEvent(detail) || !detail?.threadId) return;
      setTasks((prev) => prev.filter((t) => t.id !== detail.threadId));
      setSelectedTaskId((curr) => (curr === detail.threadId ? null : curr));
      deleteTicketThreadFromSQLite(detail.threadId).catch(() => {});
    };

    const handleTaskMessageEvent = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!detail?.threadId) return;
      const matchesExistingTask = tasks.some((t) => t.id === detail.threadId);
      if (!isTaskEvent(detail) && !matchesExistingTask) return;
      invalidateTicketsCache();
      fetchTasks();
    };

    window.addEventListener('samwad_thread_created', handleTaskThreadChanged);
    window.addEventListener('samwad_thread_updated', handleTaskThreadChanged);
    window.addEventListener('samwad_thread_deleted', handleTaskThreadDeleted);
    window.addEventListener('samwad_thread_permission_changed', handleTaskThreadChanged);
    window.addEventListener('samwad_message_created', handleTaskMessageEvent);
    window.addEventListener('samwad_message_updated', handleTaskMessageEvent);
    window.addEventListener('samwad_message_deleted', handleTaskMessageEvent);

    return () => {
      window.removeEventListener('samwad_thread_created', handleTaskThreadChanged);
      window.removeEventListener('samwad_thread_updated', handleTaskThreadChanged);
      window.removeEventListener('samwad_thread_deleted', handleTaskThreadDeleted);
      window.removeEventListener('samwad_thread_permission_changed', handleTaskThreadChanged);
      window.removeEventListener('samwad_message_created', handleTaskMessageEvent);
      window.removeEventListener('samwad_message_updated', handleTaskMessageEvent);
      window.removeEventListener('samwad_message_deleted', handleTaskMessageEvent);
    };
  }, [fetchTasks, tasks]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  useEffect(() => {
    setSelectedLocation('ALL');
  }, [selectedTaskId]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const prog = computeTaskProgress(t);
      if (statusFilter === 'open' && prog.colorState !== 'slate') return false;
      if (statusFilter === 'in_progress' && prog.colorState !== 'blue') return false;
      if (statusFilter === 'short' && prog.colorState !== 'amber') return false;
      if (statusFilter === 'done' && prog.colorState !== 'emerald') return false;
      if (statusFilter === 'checked' && prog.colorState !== 'teal') return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const itemsMatch = (t.metadata?.items || []).some(
          (it) =>
            it.item_name.toLowerCase().includes(q) ||
            it.location.toLowerCase().includes(q) ||
            (it.item_code || '').toLowerCase().includes(q)
        );
        const titleMatch =
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.metadata?.ref_no || '').toLowerCase().includes(q) ||
          (t.metadata?.tags || []).some((tg) => tg.name.toLowerCase().includes(q));
        if (!titleMatch && !itemsMatch) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, search]);

  const uploadTaskFiles = useCallback(async (files: File[]): Promise<{ url: string }[]> => {
    const uploaded: { url: string }[] = [];
    for (const file of files) {
      try {
        const url = await uploadMediaFile(file, 'samwad');
        if (url) uploaded.push({ url });
      } catch (err) {
        console.error('[useStaffTaskAgent] Failed to upload task image:', err);
      }
    }
    return uploaded;
  }, []);

  const createTask = useCallback(
    async (input: {
      title: string;
      description?: string;
      rawText?: string;
      assignedStaffId?: string;
      items?: TaskTicketItem[];
      refNo?: string;
      recAt?: string;
      images?: { url: string }[];
      files?: File[];
      tags?: TaskTag[];
    }): Promise<TaskTicket | null> => {
      setSaving(true);
      try {
        const parsed = input.rawText ? parseIncomingStockTaskMessage(input.rawText) : null;
        const items = parsed ? parsed.items : input.items || [];
        const title =
          parsed
            ? `Physical / Received Stocks ${parsed.ref_no}`
            : input.title.trim() || 'New Task';
        const description =
          input.description?.trim() || parsed?.rec_at || 'Warehouse Task';
        const uploaded = input.files?.length ? await uploadTaskFiles(input.files) : [];
        const combinedImages = [...(input.images || []), ...uploaded];
        const initialUpdates: TaskUpdateEntry[] =
          input.rawText?.trim() || combinedImages.length > 0 || items.length > 0
            ? [
                {
                  id: `upd-${Date.now()}`,
                  text: items.length > 0 ? '' : (input.rawText?.trim() || ''),
                  images: combinedImages.length > 0 ? combinedImages : undefined,
                  author: currentUser?.userName || currentUser?.userEmail || 'Staff',
                  created_at: new Date().toISOString(),
                  card: items.length > 0
                    ? {
                        kind: 'task_checklist_initial',
                        ref_no: input.refNo || parsed?.ref_no || '',
                        rec_at: input.recAt || parsed?.rec_at || description,
                        date_str: parsed?.date_str || '',
                        done_count: items.filter((i) => i.is_completed).length,
                        total_count: items.length,
                        box_tray_note: parsed?.box_tray_note || '',
                      }
                    : undefined,
                },
              ]
            : [];

        const payload = {
          title,
          description,
          ticket_type: 'task',
          reference_type: 'general',
          owner_id: currentUser?.userId || 'system',
          assigned_staff_id: input.assignedStaffId || undefined,
          images: combinedImages.length > 0 ? combinedImages : undefined,
          metadata: {
            ref_no: input.refNo || parsed?.ref_no || '',
            date_str: parsed?.date_str || '',
            rec_at: input.recAt || parsed?.rec_at || description,
            box_tray_note: parsed?.box_tray_note || '',
            items,
            updates: initialUpdates.length > 0 ? initialUpdates : undefined,
            tags: input.tags && input.tags.length > 0 ? input.tags : undefined,
          },
        };

        const res = await ticketingClient.post('/tickets', payload);
        invalidateTicketsCache();
        const raw = res?.data?.data;
        const created: TaskTicket | null = raw ? normalizeTaskTicket(raw) : null;
        if (created?.id) {
          setTasks((prev) => [created, ...prev]);
          setSelectedTaskId(created.id);
        }
        return created;
      } catch (err) {
        console.error('[useStaffTaskAgent] Failed to create task:', err);
        return null;
      } finally {
        setSaving(false);
      }
    },
    [currentUser?.userId, uploadTaskFiles]
  );

  const createTaskFromParsed = useCallback(
    async (parsed: ParsedIncomingStockTask, files?: File[], tags?: TaskTag[]): Promise<TaskTicket | null> => {
      return createTask({
        title: `Physical / Received Stocks ${parsed.ref_no}`,
        description: parsed.rec_at || 'MAIN GODOWN',
        rawText: parsed.raw_text || formatParsedStockUpdateMessage(parsed, parsed.items, {}, parsed.checked_by || ''),
        refNo: parsed.ref_no,
        recAt: parsed.rec_at,
        items: parsed.items,
        files,
        tags,
      });
    },
    [createTask]
  );

  const saveTaskUpdate = useCallback(
    async (taskId: string, patch: { title?: string; description?: string; status?: string; assigned_staff_id?: string; metadata?: TaskTicketMetadata; images?: { url: string }[] }) => {
      setSaving(true);
      try {
        const rawUpdated = await updateTicket(taskId, patch);
        const updated: TaskTicket | null = rawUpdated ? normalizeTaskTicket(rawUpdated) : null;
        if (updated?.id) {
          const mergedMeta =
            updated.metadata?.items && updated.metadata.items.length > 0
              ? updated.metadata
              : patch.metadata || updated.metadata;
          const finalTask = { ...updated, metadata: mergedMeta };
          setTasks((prev) => prev.map((t) => (t.id === finalTask.id ? finalTask : t)));
          return finalTask;
        }
        return null;
      } catch (err) {
        console.error('[useStaffTaskAgent] Failed to update task:', err);
        return null;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const updateItem = useCallback(
    async (task: TaskTicket, itemId: string, updater: (item: TaskTicketItem) => TaskTicketItem) => {
      const existingItems = Array.isArray(task.metadata?.items) ? task.metadata!.items! : [];
      const nextItems = existingItems.map((it) => (it.id === itemId ? updater(it) : it));
      const allDone = nextItems.length > 0 && nextItems.every((i) => i.is_completed);
      const anyDone = nextItems.some((i) => i.is_completed);
      const nextStatus = allDone ? 'in_progress' : anyDone ? 'in_progress' : 'open';

      // Optimistic local update
      const optimisticMeta: TaskTicketMetadata = { ...(task.metadata || {}), items: nextItems };
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus, metadata: optimisticMeta } : t))
      );

      await saveTaskUpdate(task.id, { status: nextStatus, metadata: optimisticMeta });
    },
    [saveTaskUpdate]
  );

  const toggleItemDone = useCallback(
    async (task: TaskTicket, itemId: string) => {
      const staffName = currentUser?.userName || currentUser?.userEmail || 'Staff';
      const nowIso = new Date().toISOString();
      await updateItem(task, itemId, (it) => {
        const nextDone = !it.is_completed;
        return {
          ...it,
          is_completed: nextDone,
          completed_qty: nextDone ? (it.completed_qty > 0 ? it.completed_qty : it.expected_qty) : 0,
          checked_by_name: nextDone ? staffName : undefined,
          checked_at: nextDone ? nowIso : undefined,
        };
      });
    },
    [currentUser?.userEmail, currentUser?.userName, updateItem]
  );

  const setItemQty = useCallback(
    async (task: TaskTicket, itemId: string, qty: number) => {
      const staffName = currentUser?.userName || currentUser?.userEmail || 'Staff';
      const nowIso = new Date().toISOString();
      const safeQty = Math.max(0, qty);
      await updateItem(task, itemId, (it) => ({
        ...it,
        completed_qty: safeQty,
        is_completed: safeQty > 0,
        checked_by_name: safeQty > 0 ? staffName : undefined,
        checked_at: safeQty > 0 ? nowIso : undefined,
      }));
    },
    [currentUser?.userEmail, currentUser?.userName, updateItem]
  );

  const attachItemPhoto = useCallback(
    async (task: TaskTicket, itemId: string, file: File) => {
      try {
        const url = await uploadMediaFile(file, 'samwad');
        if (!url) return;
        await updateItem(task, itemId, (it) => ({
          ...it,
          images: [...(it.images || []), { url }],
        }));
      } catch (err) {
        console.error('[useStaffTaskAgent] Failed to upload item photo:', err);
      }
    },
    [updateItem]
  );

  const attachTaskPhotos = useCallback(
    async (task: TaskTicket, files: File[]) => {
      if (!files.length) return;
      const uploaded = await uploadTaskFiles(files);
      if (!uploaded.length) return;
      const nextImages = [...(task.images || []), ...uploaded];
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, images: nextImages } : t)));
      await saveTaskUpdate(task.id, { images: nextImages });
    },
    [saveTaskUpdate, uploadTaskFiles]
  );

  const postTaskChatUpdate = useCallback(
    async (task: TaskTicket, text: string, files?: File[]) => {
      const uploaded = files?.length ? await uploadTaskFiles(files) : [];
      if (!text.trim() && uploaded.length === 0) return;
      const author = currentUser?.userName || currentUser?.userEmail || 'Staff';
      const nowIso = new Date().toISOString();
      const entry: TaskUpdateEntry = {
        id: `upd-${Date.now()}-${(task.metadata?.updates?.length || 0) + 1}`,
        text: text.trim(),
        images: uploaded.length > 0 ? uploaded : undefined,
        author,
        created_at: nowIso,
      };
      const parsed = text.trim() ? parseIncomingStockTaskMessage(text.trim()) : null;
      const nextMeta: TaskTicketMetadata = {
        ...(task.metadata || {}),
        ...(parsed ? {
          ref_no: parsed.ref_no || task.metadata?.ref_no,
          rec_at: parsed.rec_at || task.metadata?.rec_at,
          date_str: parsed.date_str || task.metadata?.date_str,
          items:
            task.metadata?.items && task.metadata.items.length > 0
              ? task.metadata.items
              : parsed.items.length > 0
                ? parsed.items
                : task.metadata?.items,
        } : {}),
        updates: [...(task.metadata?.updates || []), entry],
      };
      const nextImages = uploaded.length > 0 ? [...(task.images || []), ...uploaded] : task.images;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, metadata: nextMeta, images: nextImages } : t
        )
      );
      await saveTaskUpdate(task.id, {
        metadata: nextMeta,
        images: nextImages,
      });
    },
    [currentUser?.userEmail, currentUser?.userName, saveTaskUpdate, uploadTaskFiles]
  );

  const toggleTaskTag = useCallback(
    async (task: TaskTicket, tag: TaskTag) => {
      const existing = Array.isArray(task.metadata?.tags) ? task.metadata!.tags! : [];
      const exists = existing.some((t) => t.id === tag.id);
      const nextTags = exists ? existing.filter((t) => t.id !== tag.id) : [...existing, tag];
      const nextMeta: TaskTicketMetadata = { ...(task.metadata || {}), tags: nextTags };
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, metadata: nextMeta } : t))
      );
      await saveTaskUpdate(task.id, { metadata: nextMeta });
    },
    [saveTaskUpdate]
  );

  const verifyTaskChecked = useCallback(
    async (task: TaskTicket) => {
      const supervisorName = currentUser?.userName || currentUser?.userEmail || 'Supervisor';
      const nextMeta: TaskTicketMetadata = {
        ...(task.metadata || {}),
        verified_by: supervisorName,
        verified_at: new Date().toISOString(),
      };
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: 'resolved', metadata: nextMeta } : t))
      );
      await saveTaskUpdate(task.id, { status: 'resolved', metadata: nextMeta });
    },
    [currentUser?.userEmail, currentUser?.userName, saveTaskUpdate]
  );

  const commitOperationalUpdate = useCallback(
    async (
      task: TaskTicket,
      nextItems: TaskTicketItem[],
      checkedBy: string,
      startedTime: string
    ) => {
      const author = checkedBy.trim() || currentUser?.userName || currentUser?.userEmail || 'Staff';
      const nowIso = new Date().toISOString();
      const prevItems = Array.isArray(task.metadata?.items) ? task.metadata!.items! : [];
      const prevById = new Map(prevItems.map((it) => [it.id, it]));

      const normalizedNext: TaskTicketItem[] = nextItems.map((it) => {
        const prev = prevById.get(it.id);
        const changed =
          !prev ||
          Boolean(prev.is_completed) !== Boolean(it.is_completed) ||
          Number(prev.completed_qty || 0) !== Number(it.completed_qty || 0);
        if (!changed) return it;
        return {
          ...it,
          checked_by_name: it.is_completed ? author : undefined,
          checked_at: it.is_completed ? nowIso : undefined,
        };
      });

      const changes: TaskOperationalItemChange[] = normalizedNext
        .filter((it) => {
          const prev = prevById.get(it.id);
          return (
            !prev ||
            Boolean(prev.is_completed) !== Boolean(it.is_completed) ||
            Number(prev.completed_qty || 0) !== Number(it.completed_qty || 0)
          );
        })
        .map((it) => ({
          id: it.id,
          item_name: it.item_name,
          item_code: it.item_code,
          location: it.location,
          expected_qty: it.expected_qty,
          completed_qty: it.completed_qty,
          unit: it.unit,
          is_completed: it.is_completed,
          repack_instruction: it.repack_instruction,
          batch_spec: it.batch_spec,
          checked_by_name: it.checked_by_name,
          checked_at: it.checked_at,
        }));

      const doneCount = normalizedNext.filter((i) => i.is_completed).length;
      const anyDone = doneCount > 0;
      const isAlreadyClosed = task.status === 'resolved' || task.status === 'closed';
      const nextStatus = isAlreadyClosed ? task.status : anyDone ? 'in_progress' : 'open';

      const card: TaskOperationalCardData = {
        kind: 'task_checklist_update',
        ref_no: task.metadata?.ref_no || task.title,
        rec_at: task.metadata?.rec_at || task.description,
        started_time: startedTime.trim() || undefined,
        checked_by: author,
        done_count: doneCount,
        total_count: normalizedNext.length,
        changed_count: changes.length,
        changes,
      };

      const entry: TaskUpdateEntry = {
        id: `upd-${Date.now()}-${(task.metadata?.updates?.length || 0) + 1}`,
        text: '',
        author,
        created_at: nowIso,
        card,
      };

      const nextMeta: TaskTicketMetadata = {
        ...(task.metadata || {}),
        checked_by: author,
        started_time: startedTime.trim() || task.metadata?.started_time,
        items: normalizedNext,
        updates: [...(task.metadata?.updates || []), entry],
      };

      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, status: nextStatus, metadata: nextMeta } : t
        )
      );
      await saveTaskUpdate(task.id, { status: nextStatus, metadata: nextMeta });
    },
    [currentUser?.userEmail, currentUser?.userName, saveTaskUpdate]
  );

  return {
    tasks,
    filteredTasks,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId,
    selectedLocation,
    setSelectedLocation,
    loading,
    saving,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    fetchTasks,
    uploadTaskFiles,
    createTask,
    createTaskFromParsed,
    saveTaskUpdate,
    toggleItemDone,
    setItemQty,
    attachItemPhoto,
    attachTaskPhotos,
    postTaskChatUpdate,
    commitOperationalUpdate,
    toggleTaskTag,
    verifyTaskChecked,
  };
}
