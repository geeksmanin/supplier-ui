export function resolveTaskUserName(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && typeof val.name === 'string') return val.name;
  return '';
}

export function resolveTaskOwnerLabel(
  task?: { created_by?: any; assigned_to?: any } | null,
  fallback = 'Staff'
): string {
  if (!task) return fallback;
  return (
    resolveTaskUserName(task.created_by) ||
    resolveTaskUserName(task.assigned_to) ||
    fallback
  );
}

export function buildTaskBriefSummary(
  task?: {
    id?: string;
    title?: string;
    description?: string;
    images?: Array<{ url?: string }>;
    created_by?: any;
    assigned_to?: any;
  } | null
): {
  creator: string;
  brief: string;
  snippet: string;
  firstImageUrl: string;
} {
  const title = (task?.title || '').trim();
  const brief = (task?.description || '').trim();
  const snippet = brief && brief !== title ? `${title} — ${brief}` : title || brief || 'Group Task';
  return {
    creator: resolveTaskOwnerLabel(task, 'Staff'),
    brief,
    snippet,
    firstImageUrl: task?.images?.[0]?.url || '',
  };
}

export function formatTaskDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortTaskDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function cleanTitleLine(line: string): string {
  return line
    .trim()
    .replace(/^[*_~`#>-\s]+/, '')
    .replace(/[*_~`]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function deriveTaskTitle(
  rawText: string,
  explicitTitle?: string,
  hasFiles = false
): string {
  const custom = cleanTitleLine(explicitTitle || '');
  if (custom) {
    return custom.length > 90 ? `${custom.slice(0, 87)}...` : custom;
  }

  const lines = String(rawText || '').split(/\r?\n/);
  for (const line of lines) {
    const cleaned = cleanTitleLine(line);
    if (cleaned) {
      return cleaned.length > 80 ? `${cleaned.slice(0, 77)}...` : cleaned;
    }
  }

  if (hasFiles) {
    return `Stock Photo Update (${formatShortTaskDate(new Date().toISOString())})`;
  }
  return 'New Group Task';
}
