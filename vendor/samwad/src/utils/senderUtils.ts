export function resolveSenderName(m: any): string {
  if (m?.sender_name && typeof m.sender_name === 'string' && m.sender_name.trim() !== '') {
    return m.sender_name;
  }
  if (m?.senderName && typeof m.senderName === 'string' && m.senderName.trim() !== '') {
    return m.senderName;
  }
  if (m?.created_by) {
    if (typeof m.created_by === 'object') {
      if (m.created_by.name && typeof m.created_by.name === 'string' && m.created_by.name.trim() !== '') {
        return m.created_by.name;
      }
      if (m.created_by.display_name && typeof m.created_by.display_name === 'string' && m.created_by.display_name.trim() !== '') {
        return m.created_by.display_name;
      }
      if (m.created_by.String && typeof m.created_by.String === 'string' && m.created_by.String.trim() !== '') {
        return m.created_by.String;
      }
    }
    if (typeof m.created_by === 'string' && m.created_by.trim() !== '') {
      return m.created_by;
    }
  }
  if (m?.CreatedBy) {
    if (typeof m.CreatedBy === 'object') {
      if (m.CreatedBy.name && typeof m.CreatedBy.name === 'string' && m.CreatedBy.name.trim() !== '') {
        return m.CreatedBy.name;
      }
      if (m.CreatedBy.String && typeof m.CreatedBy.String === 'string' && m.CreatedBy.String.trim() !== '') {
        return m.CreatedBy.String;
      }
    }
    if (typeof m.CreatedBy === 'string' && m.CreatedBy.trim() !== '') {
      return m.CreatedBy;
    }
  }
  if (m?.author && typeof m.author === 'string' && m.author.trim() !== '') {
    return m.author;
  }
  if (m?.sender_type && m.sender_type !== 'staff' && m.sender_type !== 'system') {
    return m.sender_type;
  }
  return 'Colleague';
}

export interface ResolvedReplyTo {
  senderName: string;
  snippet: string;
  mediaUrl?: string;
  mediaType?: string;
  messageId?: string;
}

/**
 * Resolves quoted reply metadata from a message object, with fallback to in-memory lookup by reply_to_id.
 */
export function resolveReplyTo(
  m: any,
  lookupParent?: (id: string) => any
): ResolvedReplyTo | undefined {
  if (!m) return undefined;

  const replyId = m.reply_to_id || m.replyToId || m.parent_comment_id || m.replyTo?.messageId || m.replyTo?.id || m.reply_to?.id || m.reply_to?.ID;

  // 1. Direct replyTo object (already mapped in WhatsAppMessageProps format)
  if (m.replyTo && typeof m.replyTo === 'object' && (m.replyTo.senderName || m.replyTo.snippet)) {
    return {
      senderName: m.replyTo.senderName || 'Colleague',
      snippet: (typeof m.replyTo.snippet === 'object' ? m.replyTo.snippet?.String : m.replyTo.snippet) || '',
      mediaUrl: (typeof m.replyTo.mediaUrl === 'object' ? m.replyTo.mediaUrl?.String : m.replyTo.mediaUrl) || undefined,
      mediaType: (typeof m.replyTo.mediaType === 'object' ? m.replyTo.mediaType?.String : m.replyTo.mediaType) || undefined,
      messageId: replyId ? String(replyId) : undefined,
    };
  }

  // 2. reply_to parent message object (from API, IDB, or notification)
  let parent = m.reply_to;
  if (!parent && typeof m.replyTo === 'object' && (m.replyTo.text || m.replyTo.content || m.replyTo.id)) {
    parent = m.replyTo;
  }

  // 3. Fallback: In-memory lookup by reply_to_id if parent object was not serialized
  if (!parent && replyId && lookupParent) {
    parent = lookupParent(String(replyId));
  }

  if (parent && typeof parent === 'object') {
    const rawText = (typeof parent.text === 'object' ? parent.text?.String : parent.text) ||
      parent.content ||
      (typeof parent.message === 'object' ? parent.message?.String : parent.message) ||
      parent.body ||
      '';
    const rawMediaUrl = (typeof parent.media_url === 'object' ? parent.media_url?.String : parent.media_url) ||
      parent.mediaUrl ||
      undefined;
    const rawMediaType = (typeof parent.media_type === 'object' ? parent.media_type?.String : parent.media_type) ||
      parent.mediaType ||
      undefined;

    return {
      senderName: resolveSenderName(parent) || 'Colleague',
      snippet: rawText,
      mediaUrl: rawMediaUrl,
      mediaType: rawMediaType,
      messageId: (parent.id || parent.ID || replyId) ? String(parent.id || parent.ID || replyId) : undefined,
    };
  }

  return undefined;
}
