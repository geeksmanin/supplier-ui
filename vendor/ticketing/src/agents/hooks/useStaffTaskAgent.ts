import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { getCurrentUser, uploadMediaFile, useToast } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchTicketsPage, invalidateTicketsCache, useStaffTicketing } from './useStaffTicketing';
import { deriveTaskTitle } from '../../utils/taskFormatting';
import type { TaskTag } from '../../utils/taskTagsStore';
import type { TaskThreadClient, TaskThreadSummary } from '../staff/StaffTaskAgentView.types';
import {
  getCachedTasksFromSQLite,
  upsertTasksToSQLite,
  deleteTicketThreadFromSQLite,
} from '../../utils/ticketingLocalDB';

export type TaskColorState = 'slate' | 'blue' | 'teal';
export type TaskSaveStatus = 'idle' | 'saving' | 'error';

export interface TaskUpdateEntry {
  id: string;
  text: string;
  images?: { url: string }[];
  author?: string;
  created_at: string;
  card?: Record<string, any>;
}

export interface TaskTicketMetadata {
  ref_no?: string;
  date_str?: string;
  rec_at?: string;
  checked_by?: string;
  verified_by?: string;
  verified_at?: string;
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
  created_by?: string | { id?: string; name?: string };
  images?: { url: string }[];
  metadata?: TaskTicketMetadata;
  business_code?: string;
  created_at?: string;
  updated_at?: string;
}

export type TaskFilterKey = 'all' | 'open' | 'in_progress' | 'checked';

const TASK_PAGE_SIZE = 50;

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
  colorState: TaskColorState;
  label: string;
} {
  const status = String(task.status || '').toLowerCase();
  if (status === 'resolved' || status === 'closed' || Boolean(task.metadata?.verified_by)) {
    return { colorState: 'teal', label: 'CHECKED' };
  }
  if (status === 'in_progress') {
    return { colorState: 'blue', label: 'Working' };
  }
  return { colorState: 'slate', label: 'Open' };
}

function mergeTaskList(prev: TaskTicket[], incoming: TaskTicket[]): TaskTicket[] {
  const existingMap = new Map(prev.map((t) => [t.id, t]));
  const result = [...prev];
  for (const item of incoming) {
    const idx = result.findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      result[idx] = { ...existingMap.get(item.id), ...item };
    } else {
      result.push(item);
    }
  }
  return result;
}

export function useStaffTaskAgent(threadClient?: TaskThreadClient) {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<TaskTicket[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<TaskSaveStatus>('idle');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<TaskFilterKey>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [threadSummariesByTaskId, setThreadSummariesByTaskId] = useState<Record<string, TaskThreadSummary>>({});

  const currentUser = getCurrentUser();
  const { updateTicket, deleteTicket } = useStaffTicketing(currentUser?.userId, false);

  const tasksRef = useRef<TaskTicket[]>([]);
  tasksRef.current = tasks;
  const selectedTaskIdRef = useRef<string | null>(selectedTaskId);
  selectedTaskIdRef.current = selectedTaskId;
  const currentUserIdRef = useRef<string>(currentUser?.userId || '');
  currentUserIdRef.current = currentUser?.userId || '';
  const threadClientRef = useRef<TaskThreadClient | undefined>(threadClient);
  threadClientRef.current = threadClient;
  const threadSummariesRef = useRef<Record<string, TaskThreadSummary>>(threadSummariesByTaskId);
  threadSummariesRef.current = threadSummariesByTaskId;

  const refreshThreadSummaries = useCallback(async () => {
    const client = threadClientRef.current;
    if (!client?.fetchTaskThreads) return;
    try {
      const threads = await client.fetchTaskThreads({ limit: 200 });
      if (!Array.isArray(threads)) return;
      const byTask: Record<string, TaskThreadSummary> = {};
      for (const thr of threads) {
        const key = String(thr?.entity_id || thr?.id || '').trim();
        if (key) byTask[key] = thr;
      }
      setThreadSummariesByTaskId(byTask);
    } catch {
      // Non-critical list snippet enrichment
    }
  }, []);

  const clearTaskUnread = useCallback((taskId: string) => {
    if (!taskId) return;
    setThreadSummariesByTaskId((prev) => {
      const existing = prev[taskId];
      if (!existing || !existing.unread_count) return prev;
      return {
        ...prev,
        [taskId]: { ...existing, unread_count: 0 },
      };
    });
  }, []);

  const applyThreadActivity = useCallback((taskId: string, patch: Partial<TaskThreadSummary>) => {
    if (!taskId) return;
    setThreadSummariesByTaskId((prev) => ({
      ...prev,
      [taskId]: {
        id: prev[taskId]?.id || patch.id || '',
        ...prev[taskId],
        ...patch,
      },
    }));
  }, []);

  const fetchTasks = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    try {
      if (forceRefresh) {
        invalidateTicketsCache();
      }
      const res = await fetchTicketsPage(1, TASK_PAGE_SIZE, { ticket_type: 'task' });
      const normalized = (res.items || []).map(normalizeTaskTicket);
      setTasks(normalized);
      setPage(1);
      setHasMore(Boolean(res.hasMore));
      upsertTasksToSQLite(normalized, true).catch(() => {});
      void refreshThreadSummaries();
    } catch (err) {
      console.error('[useStaffTaskAgent] Failed to load tasks:', err);
      const cached = await getCachedTasksFromSQLite('ALL', '').catch(() => []);
      if (cached.length > 0) {
        setTasks(cached.map(normalizeTaskTicket));
      }
    } finally {
      setLoading(false);
    }
  }, [refreshThreadSummaries]);

  const loadMoreTasks = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const res = await fetchTicketsPage(nextPage, TASK_PAGE_SIZE, { ticket_type: 'task' });
      const incoming = (res.items || []).map(normalizeTaskTicket);
      setTasks((prev) => {
        const merged = mergeTaskList(prev, incoming);
        upsertTasksToSQLite(merged, false).catch(() => {});
        return merged;
      });
      setPage(nextPage);
      setHasMore(Boolean(res.hasMore));
    } catch (err) {
      console.error('[useStaffTaskAgent] Failed to load more tasks:', err);
      showToast('Failed to load more group tasks', 'error');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loading, loadingMore, page, showToast]);

  useEffect(() => {
    getCachedTasksFromSQLite('ALL', '')
      .then((cached) => {
        if (cached.length > 0) {
          setTasks((prev) => (prev.length === 0 ? cached.map(normalizeTaskTicket) : prev));
        }
      })
      .catch(() => {});
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTaskEvent = (detail: any) => {
      const et = String(detail?.entity_type || '').toLowerCase();
      const tt = String(detail?.ticket_type || '').toLowerCase();
      return et === 'task' || tt === 'task';
    };
    const isSelfEvent = (detail: any) => {
      const me = currentUserIdRef.current;
      if (!me) return false;
      const actor = String(detail?.actor_id || detail?.sender_id || detail?.created_by || '');
      return Boolean(actor) && actor === me;
    };

    const handleTaskThreadChanged = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!isTaskEvent(detail)) return;
      invalidateTicketsCache();
      void fetchTasks(true);
      if (
        detail?.action === 'create' &&
        detail?.title &&
        !isSelfEvent(detail) &&
        detail?.threadId !== selectedTaskIdRef.current
      ) {
        showToast(`New Group Task: ${detail.title}`, 'info');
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
      const tid = String(detail?.threadId || '');
      if (!tid) return;
      const matchesTaskOrSummary =
        isTaskEvent(detail) ||
        tasksRef.current.some((t) => t.id === tid) ||
        Object.values(threadSummariesRef.current).some((s) => s.id === tid);
      if (!matchesTaskOrSummary) return;
      void refreshThreadSummaries();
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
  }, [fetchTasks, refreshThreadSummaries, showToast]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const prog = computeTaskProgress(t);
      if (statusFilter === 'open' && prog.colorState !== 'slate') return false;
      if (statusFilter === 'in_progress' && prog.colorState !== 'blue') return false;
      if (statusFilter === 'checked' && prog.colorState !== 'teal') return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const summary = threadSummariesByTaskId[t.id];
        const titleMatch =
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.metadata?.rec_at || '').toLowerCase().includes(q) ||
          (summary?.last_message_snippet || summary?.last_message_text || '').toLowerCase().includes(q) ||
          (t.metadata?.tags || []).some((tg) => tg.name.toLowerCase().includes(q));
        if (!titleMatch) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, search, threadSummariesByTaskId]);

  const uploadTaskFiles = useCallback(
    async (files: File[]): Promise<{ uploaded: { url: string }[]; failedCount: number }> => {
      const uploaded: { url: string }[] = [];
      let failedCount = 0;
      for (const file of files) {
        try {
          const url = await uploadMediaFile(file, 'samwad');
          if (url) uploaded.push({ url });
          else failedCount += 1;
        } catch (err) {
          failedCount += 1;
          console.error('[useStaffTaskAgent] Failed to upload task image:', err);
        }
      }
      if (failedCount > 0) {
        showToast(`${failedCount} image(s) failed to upload`, 'error');
      }
      return { uploaded, failedCount };
    },
    [showToast]
  );

  const createTask = useCallback(
    async (input: {
      title?: string;
      description?: string;
      recAt?: string;
      rawText?: string;
      assignedStaffId?: string;
      images?: { url: string }[];
      files?: File[];
      tags?: TaskTag[];
    }): Promise<TaskTicket | null> => {
      setSaving(true);
      setSaveStatus('saving');
      try {
        let uploadedImages: { url: string }[] = [];
        if (input.files?.length) {
          const res = await uploadTaskFiles(input.files);
          uploadedImages = res.uploaded;
          const hasText = Boolean((input.rawText || input.title || '').trim());
          if (uploadedImages.length === 0 && !hasText) {
            setSaveStatus('error');
            return null;
          }
        }

        const combinedImages = [...(input.images || []), ...uploadedImages];
        const rawBody = (input.rawText ?? input.description ?? '').trim();
        const title = deriveTaskTitle(rawBody, input.title, combinedImages.length > 0);
        const recAt = (input.recAt ?? '').trim();
        const description = rawBody || recAt || title;

        const payload = {
          title,
          description,
          ticket_type: 'task',
          reference_type: 'general',
          owner_id: currentUserIdRef.current || 'system',
          assigned_staff_id: input.assignedStaffId || undefined,
          images: combinedImages.length > 0 ? combinedImages : undefined,
          metadata: {
            ...(recAt ? { rec_at: recAt } : {}),
            ...(input.tags && input.tags.length > 0 ? { tags: input.tags } : {}),
          },
        };

        const res = await ticketingClient.post('/tickets', payload);
        invalidateTicketsCache();
        const raw = res?.data?.data;
        const created: TaskTicket | null = raw ? normalizeTaskTicket(raw) : null;
        if (!created?.id) {
          setSaveStatus('error');
          showToast('Failed to create group ticket', 'error');
          return null;
        }
        setTasks((prev) => [created, ...prev]);
        setSelectedTaskId(created.id);
        setSaveStatus('idle');
        void refreshThreadSummaries();
        return created;
      } catch (err: any) {
        console.error('[useStaffTaskAgent] Failed to create group ticket:', err);
        setSaveStatus('error');
        const msg = err?.response?.data?.error?.message || 'Failed to create group ticket';
        showToast(msg, 'error');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [refreshThreadSummaries, showToast, uploadTaskFiles]
  );

  const saveTaskUpdate = useCallback(
    async (
      taskId: string,
      patch: {
        title?: string;
        description?: string;
        status?: string;
        assigned_staff_id?: string;
        metadata?: TaskTicketMetadata;
        images?: { url: string }[];
      },
      optimisticTask?: TaskTicket
    ): Promise<TaskTicket | null> => {
      const prevSnapshot = tasksRef.current.find((t) => t.id === taskId) || null;
      if (optimisticTask) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? optimisticTask : t)));
      }
      setSaving(true);
      setSaveStatus('saving');
      try {
        const rawUpdated = await updateTicket(taskId, patch);
        const updated: TaskTicket | null = rawUpdated ? normalizeTaskTicket(rawUpdated) : null;
        if (!updated?.id) {
          throw new Error('Server did not return updated ticket');
        }
        const finalTask: TaskTicket = {
          ...prevSnapshot,
          ...updated,
          metadata: {
            ...(prevSnapshot?.metadata || {}),
            ...(patch.metadata || {}),
            ...(updated.metadata || {}),
          },
        };
        setTasks((prev) => prev.map((t) => (t.id === finalTask.id ? finalTask : t)));
        setSaveStatus('idle');
        return finalTask;
      } catch (err: any) {
        console.error('[useStaffTaskAgent] Failed to update task:', err);
        if (prevSnapshot) {
          setTasks((prev) => prev.map((t) => (t.id === taskId ? prevSnapshot : t)));
        }
        setSaveStatus('error');
        const msg = err?.response?.data?.error?.message || 'Failed to save changes — reverted';
        showToast(msg, 'error');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [showToast, updateTicket]
  );

  const toggleTaskTag = useCallback(
    async (task: TaskTicket, tag: TaskTag) => {
      const latest = tasksRef.current.find((t) => t.id === task.id) || task;
      const existing = Array.isArray(latest.metadata?.tags) ? latest.metadata!.tags! : [];
      const exists = existing.some((t) => t.id === tag.id);
      const nextTags = exists ? existing.filter((t) => t.id !== tag.id) : [...existing, tag];
      const nextMeta: TaskTicketMetadata = { ...(latest.metadata || {}), tags: nextTags };
      await saveTaskUpdate(
        latest.id,
        { metadata: nextMeta },
        { ...latest, metadata: nextMeta }
      );
    },
    [saveTaskUpdate]
  );

  const markTaskWorking = useCallback(
    async (task: TaskTicket) => {
      const latest = tasksRef.current.find((t) => t.id === task.id) || task;
      const statusLower = String(latest.status || '').toLowerCase();
      if (statusLower === 'in_progress' || statusLower === 'resolved' || statusLower === 'closed') {
        return;
      }
      await saveTaskUpdate(
        latest.id,
        { status: 'in_progress' },
        { ...latest, status: 'in_progress' }
      );
    },
    [saveTaskUpdate]
  );

  const verifyTaskChecked = useCallback(
    async (task: TaskTicket) => {
      const latest = tasksRef.current.find((t) => t.id === task.id) || task;
      const supervisorName = currentUser?.userName || currentUser?.userEmail || 'Supervisor';
      const nextMeta: TaskTicketMetadata = {
        ...(latest.metadata || {}),
        verified_by: supervisorName,
        verified_at: new Date().toISOString(),
      };
      await saveTaskUpdate(
        latest.id,
        { status: 'resolved', metadata: nextMeta },
        { ...latest, status: 'resolved', metadata: nextMeta }
      );
    },
    [currentUser?.userEmail, currentUser?.userName, saveTaskUpdate]
  );

  const deleteTask = useCallback(
    async (task: TaskTicket): Promise<boolean> => {
      setSaving(true);
      setSaveStatus('saving');
      try {
        await deleteTicket(task.id);
        setTasks((prev) => {
          const next = prev.filter((t) => t.id !== task.id);
          upsertTasksToSQLite(next, true).catch(() => {});
          return next;
        });
        setSelectedTaskId((curr) => (curr === task.id ? null : curr));
        await deleteTicketThreadFromSQLite(task.id);
        setSaveStatus('idle');
        showToast(`Deleted "${task.title}"`, 'success');
        return true;
      } catch (err: any) {
        console.error('[useStaffTaskAgent] Failed to delete group ticket:', err);
        setSaveStatus('error');
        const msg = err?.response?.data?.error?.message || 'Failed to delete group ticket';
        showToast(msg, 'error');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [deleteTicket, showToast]
  );

  return {
    tasks,
    filteredTasks,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId,
    loading,
    loadingMore,
    hasMore,
    saving,
    saveStatus,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    threadSummariesByTaskId,
    clearTaskUnread,
    applyThreadActivity,
    fetchTasks,
    loadMoreTasks,
    uploadTaskFiles,
    createTask,
    saveTaskUpdate,
    toggleTaskTag,
    markTaskWorking,
    verifyTaskChecked,
    deleteTask,
  };
}
