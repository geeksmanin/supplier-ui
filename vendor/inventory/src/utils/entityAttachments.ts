export {
  ENTITY_TYPE_PURCHASE_ORDER,
  PO_MEDIA_FOLDER,
  ENTITY_TYPE_GRN,
  GRN_MEDIA_FOLDER,
  MAX_ENTITY_ATTACHMENTS,
  createDraftToken,
  normalizeAttachmentUrl,
  attachmentUrlsMatch,
  resolveAttachmentMediaUrl,
  listDraftAttachments,
  listEntityAttachments,
  bindDraftAttachments,
  syncDraftAttachmentUrls,
  syncEntityAttachmentUrls,
} from '@geeksman/core-ui';
export type { EntityAttachment } from '@geeksman/core-ui';
