import { apiClient } from '@geeksman/core-ui';

export interface ChannelTarget {
  type: 'thread' | 'comment' | 'room';
  fetchEndpoint: string;
  postEndpoint: string;
  client: any;
  entityName?: string;
  entityId?: string;
  payloadBuilder: (content: string, replyToMsgId?: string, mediaUrl?: string, mediaType?: string, mediaName?: string, photos?: string[]) => Record<string, any>;
}

// All channels route to Samwad threads
export function resolveChannelTarget(channelId: string): ChannelTarget {
  if (!channelId) {
    return {
      type: 'thread',
      fetchEndpoint: '/samwad/threads',
      postEndpoint: '/samwad/threads',
      client: apiClient,
      payloadBuilder: (content) => ({ text: content, content, type: 'text' })
    };
  }

  const cleanId = channelId.replace(/^thr-/, '');
  return {
    type: 'thread',
    fetchEndpoint: `/samwad/threads/${cleanId}/messages`,
    postEndpoint: `/samwad/threads/${cleanId}/messages`,
    entityId: cleanId,
    client: apiClient,
    payloadBuilder: (content, replyToMsgId, mediaUrl, mediaType, mediaName, photos) => ({
      text: content,
      content: content,
      type: (mediaUrl || (photos && photos.length > 0)) ? 'media' : 'text',
      sender_type: 'staff',
      ...(mediaUrl ? { media_url: mediaUrl, media_type: mediaType || 'image/png', media_name: mediaName || 'photo.png' } : {}),
      ...(replyToMsgId ? { reply_to_id: replyToMsgId } : {}),
      ...(photos && photos.length > 0 ? {
        metadata: {
          photos,
          balance_photos: photos,
        }
      } : {})
    })
  };
}

