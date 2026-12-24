export interface TaskTag {
  id: string;
  name: string;
  color: string;
}

export const TASK_TAG_COLOR_PALETTE: string[] = [
  '#ea580c', // Orange
  '#2563eb', // Blue
  '#7c3aed', // Purple
  '#059669', // Emerald
  '#d97706', // Amber
  '#dc2626', // Red
  '#0891b2', // Cyan
  '#db2777', // Pink
  '#475569', // Slate
];

export const DEFAULT_TASK_TAGS: TaskTag[] = [
  { id: 'tag-incoming-rec-stocks', name: 'INCOMING REC STOCKS', color: '#ea580c' },
  { id: 'tag-repacked-stocks', name: 'RE-PACKED STOCKS', color: '#2563eb' },
  { id: 'tag-barcode-stickers', name: 'BARCODE STICKERS', color: '#7c3aed' },
  { id: 'tag-payment-due-bills', name: 'PAYMENT DUE BILLS', color: '#059669' },
];

const STORAGE_KEY = 'samwad_task_tags_v1';

export function getTaskTags(): TaskTag[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TASK_TAGS;
}

export function saveTaskTags(tags: TaskTag[]): TaskTag[] {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tags));
    }
  } catch {
    // ignore storage errors
  }
  return tags;
}

export function createTaskTag(name: string, color: string): TaskTag[] {
  const cleanName = name.trim().toUpperCase();
  if (!cleanName) return getTaskTags();
  const current = getTaskTags();
  const existing = current.find((t) => t.name.toUpperCase() === cleanName);
  if (existing) {
    return updateTaskTagColor(existing.id, color);
  }
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const next: TaskTag = {
    id: `tag-${slug || Date.now()}`,
    name: cleanName,
    color: color || TASK_TAG_COLOR_PALETTE[0],
  };
  return saveTaskTags([...current, next]);
}

export function updateTaskTagColor(id: string, color: string): TaskTag[] {
  const current = getTaskTags();
  return saveTaskTags(current.map((t) => (t.id === id ? { ...t, color } : t)));
}

export function deleteTaskTag(id: string): TaskTag[] {
  const current = getTaskTags();
  return saveTaskTags(current.filter((t) => t.id !== id));
}
