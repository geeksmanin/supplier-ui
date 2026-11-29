import { apiClient, resolveMediaUrl } from '@geeksman/core-ui';

export const ENTITY_TYPE_PURCHASE_ORDER = 'purchase_order' as const;
export const PO_MEDIA_FOLDER = 'purchase-orders';
export const ENTITY_TYPE_GRN = 'grn' as const;
export const GRN_MEDIA_FOLDER = 'grns';
export const MAX_ENTITY_ATTACHMENTS = 5;

export interface EntityAttachment {
  id: number;
  file_name: string;
  file_url: string;
  draft_token?: string;
}

export function createDraftToken(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `draft-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function normalizeAttachmentUrl(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // fall through
  }
  return trimmed.startsWith('/') ? trimmed : trimmed.replace(/^\/+/, '');
}

export function attachmentUrlsMatch(a: string, b: string): boolean {
  return normalizeAttachmentUrl(a) === normalizeAttachmentUrl(b);
}

export function resolveAttachmentMediaUrl(fileUrl: string): string {
  return resolveMediaUrl(fileUrl);
}

export async function listDraftAttachments(draftToken: string): Promise<EntityAttachment[]> {
  const res = await apiClient.get('/erp/attachments', {
    params: { draft_token: draftToken }
  });
  return (res.data?.data || []) as EntityAttachment[];
}

export async function listEntityAttachments(
  entityType: string,
  entityId: string | number
): Promise<EntityAttachment[]> {
  const res = await apiClient.get('/erp/attachments', {
    params: {
      entity_type: entityType,
      entity_id: String(entityId)
    }
  });
  return (res.data?.data || []) as EntityAttachment[];
}

export async function bindDraftAttachments(
  draftToken: string,
  entityType: string,
  entityId: string | number
): Promise<void> {
  await apiClient.post('/erp/attachments/bind-draft', {
    draft_token: draftToken,
    entity_type: entityType,
    entity_id: String(entityId)
  });
}

export async function syncDraftAttachmentUrls(
  draftToken: string,
  existing: EntityAttachment[],
  urls: string[]
): Promise<EntityAttachment[]> {
  const previousUrls = new Set(existing.map((a) => normalizeAttachmentUrl(a.file_url)));
  const nextUrls = new Set(urls.map(normalizeAttachmentUrl));

  for (const url of urls) {
    if ([...previousUrls].some((prev) => attachmentUrlsMatch(prev, url))) continue;
    await apiClient.post('/erp/attachments', {
      draft_token: draftToken,
      file_name: url.split('/').pop() || 'attachment',
      file_url: url
    });
  }
  for (const attachment of existing) {
    if ([...nextUrls].some((next) => attachmentUrlsMatch(next, attachment.file_url))) continue;
    await apiClient.delete(`/erp/attachments/${attachment.id}`);
  }
  return listDraftAttachments(draftToken);
}

export async function syncEntityAttachmentUrls(
  entityType: string,
  entityId: string | number,
  existing: EntityAttachment[],
  urls: string[]
): Promise<EntityAttachment[]> {
  const previousUrls = new Set(existing.map((a) => normalizeAttachmentUrl(a.file_url)));
  const nextUrls = new Set(urls.map(normalizeAttachmentUrl));

  for (const url of urls) {
    if ([...previousUrls].some((prev) => attachmentUrlsMatch(prev, url))) continue;
    await apiClient.post('/erp/attachments', {
      entity_type: entityType,
      entity_id: String(entityId),
      file_name: url.split('/').pop() || 'attachment',
      file_url: url
    });
  }
  for (const attachment of existing) {
    if ([...nextUrls].some((next) => attachmentUrlsMatch(next, attachment.file_url))) continue;
    await apiClient.delete(`/erp/attachments/${attachment.id}`);
  }
  return listEntityAttachments(entityType, entityId);
}
