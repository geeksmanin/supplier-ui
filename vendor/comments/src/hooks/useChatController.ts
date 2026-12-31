import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ChatMessage, ChatMessageImage } from '../components/ChatPanelDesktop';
import { getBaseUrl, isMobileDevice, openEventStreamDB, toRelativeMediaUrl, uploadMediaFile, registerNotificationConsumer } from '@geeksman/core-ui';

import { commentsClient } from '../api/commentsClient';

export const fetchEntityComments = (entityName: string, entityId: string) =>
  commentsClient.get('/comments', { params: { entity_name: entityName, entity_id: entityId } });

export const createEntityComment = (payload: {
  entity_name: string;
  entity_id: string;
  content: string;
  parent_comment_id?: string | null;
  images?: any[];
}) => commentsClient.post('/comments', payload);

// ─── INDEXEDDB HELPERS ────────────────────────────────────────────────────────

const openDB = (): Promise<IDBDatabase> => {
  return openEventStreamDB();
};

const saveDraftToCache = async (conversationId: string, text: string) => {
  try {
    const db = await openDB();
    const transaction = db.transaction('chat_drafts', 'readwrite');
    const store = transaction.objectStore('chat_drafts');
    store.put({ conversationId, text });
  } catch (err) {
    console.warn('Failed to save draft to IndexedDB cache:', err);
  }
};

const getCachedDraft = async (conversationId: string): Promise<string> => {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const transaction = db.transaction('chat_drafts', 'readonly');
      const store = transaction.objectStore('chat_drafts');
      const request = store.get(conversationId);
      request.onsuccess = () => {
        resolve(request.result ? request.result.text : '');
      };
      request.onerror = () => resolve('');
    });
  } catch (err) {
    console.warn('Failed to get draft from IndexedDB cache:', err);
    return '';
  }
};

const getCachedMessages = async (conversationId: string): Promise<ChatMessage[]> => {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const transaction = db.transaction('chat_messages', 'readwrite');
      const store = transaction.objectStore('chat_messages');
      const request = store.getAll();
      request.onsuccess = () => {
        const all = (request.result || []) as ChatMessage[];
        const filtered: ChatMessage[] = [];
        for (const m of all) {
          const hasContent = Boolean(m.content && m.content.trim());
          const hasImages = Boolean(m.images && m.images.length > 0);
          if (!hasContent && !hasImages) {
            // Purge corrupt / blank ghost messages from IndexedDB
            try {
              if (m.id) store.delete(m.id);
            } catch (e) { }
            continue;
          }
          if ((m as any).conversation_id === conversationId || (m as any).entity_id === conversationId) {
            filtered.push(m);
          }
        }
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        resolve(filtered);
      };
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn('Failed to load from IndexedDB cache:', err);
    return [];
  }
};

const saveMessagesToCache = async (messages: ChatMessage[], conversationId?: string) => {
  try {
    const db = await openDB();
    const transaction = db.transaction('chat_messages', 'readwrite');
    const store = transaction.objectStore('chat_messages');
    messages.forEach(msg => {
      const hasContent = Boolean(msg.content && msg.content.trim());
      const hasImages = Boolean(msg.images && msg.images.length > 0);
      if (!hasContent && !hasImages) {
        // Do not cache blank messages; clean up if present
        try {
          if (msg.id) store.delete(msg.id);
        } catch (e) { }
        return;
      }
      // Always stamp conversation_id so the index can retrieve messages on re-mount
      const record = conversationId
        ? { ...msg, conversation_id: (msg as any).conversation_id || conversationId }
        : msg;
      store.put(record);
    });
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (err) {
    console.warn('Failed to save to IndexedDB cache:', err);
  }
};

const deleteMessageFromCache = async (msgId: string) => {
  try {
    const db = await openDB();
    const transaction = db.transaction('chat_messages', 'readwrite');
    const store = transaction.objectStore('chat_messages');
    store.delete(msgId);
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (err) {
    console.warn('Failed to delete message from IndexedDB cache:', err);
  }
};

// ─── STANDALONE CHAT API HELPERS ──────────────────────────────────────────────

export interface ChatApiConfig {
  apiBaseUrl: string;
  tenantCode: string;
  userToken?: string;
  organisationId?: string;
  entityName?: string;
  conversationId?: string;
  resolveUrl?: (path: string) => string;
}

export const resolveApiBaseUrl = (apiBaseUrl?: string): string => {
  if (apiBaseUrl) return apiBaseUrl;
  try {
    return getBaseUrl();
  } catch (e) {
    return '/api/v1';
  }
};

export const fetchCommentsApi = async (config: ChatApiConfig, since?: string): Promise<ChatMessage[]> => {
  const { apiBaseUrl, tenantCode, userToken, organisationId, entityName, conversationId, resolveUrl } = config;
  if (!conversationId) return [];
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-Code': tenantCode || 'platform',
  };
  if (organisationId) {
    headers['X-Organisation-ID'] = organisationId;
  }
  if (userToken) {
    headers['Authorization'] = `Bearer ${userToken}`;
  }

  let requestUrl = '';
  if (resolveUrl) {
    const sinceParam = since ? `&since=${encodeURIComponent(since)}` : '';
    requestUrl = resolveUrl(`/comments/comments?entity_name=${entityName || 'ticket'}&entity_id=${conversationId}${sinceParam}`);
  } else {
    const activeBaseUrl = resolveApiBaseUrl(apiBaseUrl);
    let cleanBase = activeBaseUrl.replace(/\/$/, '');
    if (cleanBase.endsWith('/comments')) {
      cleanBase = cleanBase.substring(0, cleanBase.length - 9);
    }
    const sinceParam = since ? `&since=${encodeURIComponent(since)}` : '';
    requestUrl = `${cleanBase}/comments/comments?entity_name=${entityName || 'ticket'}&entity_id=${conversationId}${sinceParam}`;
  }

  const res = await axios.get(requestUrl, { headers });
  const data = res.data?.data || res.data || [];
  const result: ChatMessage[] = [];
  const recurse = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const c of list) {
      if (!c) continue;
      result.push(c);
      if (c.replies && c.replies.length > 0) recurse(c.replies);
    }
  };
  recurse(data);
  return result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
};

export const sendMessageApi = async (config: ChatApiConfig, content: string, parentId?: string | null, images?: ChatMessageImage[]): Promise<ChatMessage> => {
  const { apiBaseUrl, tenantCode, userToken, organisationId, entityName, conversationId, resolveUrl } = config;
  if (!conversationId) throw new Error('Missing configuration parameters');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-Code': tenantCode || 'platform',
  };
  if (organisationId) {
    headers['X-Organisation-ID'] = organisationId;
  }
  if (userToken) {
    headers['Authorization'] = `Bearer ${userToken}`;
  }

  let requestUrl = '';
  if (resolveUrl) {
    requestUrl = resolveUrl('/comments/comments');
  } else {
    const activeBaseUrl = resolveApiBaseUrl(apiBaseUrl);
    let cleanBase = activeBaseUrl.replace(/\/$/, '');
    if (cleanBase.endsWith('/comments')) {
      cleanBase = cleanBase.substring(0, cleanBase.length - 9);
    }
    requestUrl = `${cleanBase}/comments/comments`;
  }

  const cleanEntityName = entityName || 'ticket';
  const payload = {
    entity_name: cleanEntityName,
    entity_id: conversationId,
    content,
    parent_comment_id: parentId || null,
    images: images || []
  };
  const res = await axios.post(requestUrl, payload, { headers });
  return res.data?.data || res.data;
};

// ─── CHAT CONTROLLER HOOK ─────────────────────────────────────────────────────

export interface UseChatControllerProps {
  conversationId: string;
  currentUserId: string;
  fetchComments?: (lastTimestamp?: string) => Promise<ChatMessage[]>;
  onSendMessage?: (content: string, parentId?: string | null, images?: ChatMessageImage[]) => Promise<ChatMessage>;
  onFilesUpload?: (files: File[]) => Promise<ChatMessageImage[]>;
  apiBaseUrl?: string;
  tenantCode?: string;
  userToken?: string;
  organisationId?: string;
  entityName?: string;
  maxVideoDurationSeconds?: number;
  resolveUrl?: (path: string) => string;
  resolveConfig?: () => {
    apiBaseUrl?: string;
    tenantCode?: string;
    userToken?: string;
    organisationId?: string;
  };
  initialScrollPosition?: 'top' | 'bottom';
  enableImageEditor?: boolean;
  enableDocumentViewer?: boolean;
}

export function useChatController({
  conversationId,
  currentUserId,
  fetchComments,
  onSendMessage,
  onFilesUpload,
  apiBaseUrl,
  tenantCode,
  userToken,
  organisationId,
  entityName,
  maxVideoDurationSeconds = 15,
  resolveUrl,
  resolveConfig,
  initialScrollPosition = 'bottom',
  enableImageEditor = true,
  enableDocumentViewer = true
}: UseChatControllerProps) {
  const effectiveUserToken = userToken || (() => {
    try {
      return localStorage.getItem('token') || localStorage.getItem('access_token') || '';
    } catch (e) {
      return '';
    }
  })();

  const [comments, setComments] = useState<ChatMessage[]>([]);
  const [newComment, setNewComment] = useState('');
  const [uploadedImages, setUploadedImages] = useState<ChatMessageImage[]>([]);
  const [commentUploading, setCommentUploading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    url: string;
    caption?: string;
    isComposing?: boolean;
    file?: File;
  }>({ isOpen: false, url: '' });

  const baseTextRef = useRef('');
  const shouldSpeechBeActiveRef = useRef(false);
  const draftLoadedRef = useRef(false);

  useEffect(() => {
    draftLoadedRef.current = false;
  }, [conversationId]);

  useEffect(() => {
    if (conversationId && draftLoadedRef.current) {
      saveDraftToCache(conversationId, newComment);
    }
  }, [newComment, conversationId]);

  // Scroll bottoms
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Dynamic configuration resolver merging static props & resolveConfig callback
  const getActiveConfig = (): ChatApiConfig => {
    const dynamic = resolveConfig ? resolveConfig() : {};
    return {
      apiBaseUrl: dynamic.apiBaseUrl || apiBaseUrl || '',
      tenantCode: dynamic.tenantCode || tenantCode || 'platform',
      userToken: dynamic.userToken || userToken || effectiveUserToken,
      organisationId: dynamic.organisationId || organisationId,
      entityName,
      conversationId,
      resolveUrl
    };
  };

  // Default fetchComments callback
  const defaultFetchComments = async (since?: string): Promise<ChatMessage[]> => {
    return fetchCommentsApi(getActiveConfig(), since);
  };

  // Default onSendMessage callback
  const defaultOnSendMessage = async (content: string, parentId?: string | null, images?: ChatMessageImage[]): Promise<ChatMessage> => {
    return sendMessageApi(getActiveConfig(), content, parentId, images);
  };

  const finalFetchComments = fetchComments || defaultFetchComments;
  const finalOnSendMessage = onSendMessage || defaultOnSendMessage;

  // Always-current refs so effects never capture stale closures over callback props
  const fetchCommentsRef = useRef(finalFetchComments);
  const onSendMessageRef = useRef(finalOnSendMessage);
  useEffect(() => {
    fetchCommentsRef.current = finalFetchComments;
  });
  useEffect(() => {
    onSendMessageRef.current = finalOnSendMessage;
  });

  // Camera integration
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [recordingVideo, setRecordingVideo] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoDrawLoopRef = useRef<number | null>(null);

  // Speech Recognition States
  const [recordingTime, setRecordingTime] = useState(0);
  const [speechLanguage, setSpeechLanguageState] = useState<string>(() => {
    try {
      return localStorage.getItem('erp_dictation_lang') || localStorage.getItem('dictation_language') || 'auto';
    } catch (e) {
      return 'auto';
    }
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem('erp_dictation_lang') || localStorage.getItem('dictation_language');
      if (stored) {
        setSpeechLanguageState(stored);
      }
    } catch (e) { }
  }, []);

  const setSpeechLanguage = (lang: string) => {
    setSpeechLanguageState(lang);
    try {
      localStorage.setItem('erp_dictation_lang', lang);
      localStorage.setItem('dictation_language', lang);
    } catch (e) { }
  };

  const [speechActive, setSpeechActive] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Audio Recorder States
  const [audioRecording, setAudioRecording] = useState(false);
  const [audioRecordingPaused, setAudioRecordingPaused] = useState(false);
  const [videoMicMuted, setVideoMicMuted] = useState(true);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const commentFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timerId: any = null;
    if (recordingVideo || audioRecording) {
      setRecordingTime(0);
      timerId = setInterval(() => {
        setRecordingTime(prev => {
          if (audioRecording && audioRecordingPaused) {
            return prev;
          }
          const next = prev + 1;
          const limit = recordingVideo ? maxVideoDurationSeconds : 60; // 60s max for audio voice notes
          if (next >= limit) {
            clearInterval(timerId);
            if (recordingVideo) {
              if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
              }
              setRecordingVideo(false);
            } else if (audioRecording) {
              if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
                audioRecorderRef.current.stop();
              }
              setAudioRecording(false);
              setAudioRecordingPaused(false);
            }
            return limit;
          }
          return next;
        });
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [recordingVideo, audioRecording, audioRecordingPaused, maxVideoDurationSeconds]);

  const refreshComments = async () => {
    try {
      const serverComments = await fetchCommentsRef.current();
      if (Array.isArray(serverComments)) {
        const validServerComments = serverComments.filter(
          c => Boolean(c.content && c.content.trim()) || Boolean(c.images && c.images.length > 0)
        );
        const mapped = validServerComments.map(c => ({
          ...c,
          conversation_id: (c as any).conversation_id || conversationId
        }));
        setComments(prev => {
          const msgMap = new Map<string, ChatMessage>();
          prev.forEach(m => {
            if (m.id.startsWith('temp-') || m.status === 'sending') {
              msgMap.set(m.id, m);
            }
          });
          mapped.forEach(m => {
            msgMap.set(m.id, m);
          });
          const merged = Array.from(msgMap.values());
          merged.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
          return merged;
        });
        await saveMessagesToCache(mapped, conversationId);
        setTimeout(() => scrollToBottom(true), 50);
      }
    } catch (e) {
      console.warn('Manual refresh failed:', e);
    }
  };

  // Register window custom event listener for external header refresh button triggers
  useEffect(() => {
    const handleRefreshTrigger = () => {
      refreshComments();
    };
    window.addEventListener('chat_refresh_trigger', handleRefreshTrigger);
    return () => {
      window.removeEventListener('chat_refresh_trigger', handleRefreshTrigger);
    };
  }, [effectiveUserToken, conversationId]);

  const scrollToBottom = (smooth = true) => {
    const behavior = smooth ? 'smooth' : 'auto';
    if (viewportRef.current) {
      viewportRef.current.scrollTo({
        top: viewportRef.current.scrollHeight,
        behavior
      });
    }
    setShowScrollBottom(false);
  };

  // 1. Initial Load Cache & Fetch updates
  useEffect(() => {
    let active = true;

    const loadCacheAndSync = async () => {
      // Step A: Load instantly from IndexedDB cache or reset to []
      const cached = await getCachedMessages(conversationId);
      if (active) {
        const validCached = (cached || []).filter(
          m => Boolean(m.content && m.content.trim()) || Boolean(m.images && m.images.length > 0)
        );
        setComments(validCached);
        if (validCached.length > 0) {
          setTimeout(() => scrollToBottom(false), 30);
        }
      }

      // Step A.1: Load draft from IndexedDB
      const draft = await getCachedDraft(conversationId);
      if (active && draft) {
        setNewComment(draft);
      } else if (active) {
        setNewComment('');
      }

      // Step B: Pull message list from server to ensure 100% data sync
      if (!fetchComments && !effectiveUserToken) {
        return;
      }
      try {
        const serverComments = await fetchCommentsRef.current();
        if (active && Array.isArray(serverComments)) {
          const validServerComments = serverComments.filter(
            c => Boolean(c.content && c.content.trim()) || Boolean(c.images && c.images.length > 0)
          );
          const mapped = validServerComments.map(c => ({
            ...c,
            conversation_id: (c as any).conversation_id || conversationId
          }));

          setComments(prev => {
            // Build a map of unique messages by ID
            const msgMap = new Map<string, ChatMessage>();
            // Keep pending/sending temp messages from local state if any exist
            prev.forEach(m => {
              if (m.id.startsWith('temp-') || m.status === 'sending') {
                msgMap.set(m.id, m);
              }
            });
            // Overwrite/add server messages (real IDs take precedence)
            mapped.forEach(m => {
              msgMap.set(m.id, m);
            });
            const merged = Array.from(msgMap.values()).sort(
              (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            );
            return merged;
          });

          if (mapped.length > 0) {
            await saveMessagesToCache(mapped, conversationId);
            const isNearBottom = !viewportRef.current ||
              (viewportRef.current.scrollHeight - viewportRef.current.scrollTop - viewportRef.current.clientHeight < 200);
            if (!cached || cached.length === 0 || isNearBottom) {
              setTimeout(() => scrollToBottom(false), 50);
            }
          }
        }
      } catch (err) {
        console.warn('Network sync failed. Operating in offline/cached mode:', err);
      }
    };

    loadCacheAndSync().then(() => {
      if (active) draftLoadedRef.current = true;
    });

    return () => {
      active = false;
    };
  }, [conversationId, effectiveUserToken]);

  // Auto scroll to bottom ONLY when conversation changes or new messages arrive while user is near bottom
  const prevCommentCountRef = useRef(0);
  const prevConvIdRef = useRef(conversationId);

  useEffect(() => {
    const isNewConv = prevConvIdRef.current !== conversationId;
    prevConvIdRef.current = conversationId;

    if (isNewConv) {
      prevCommentCountRef.current = comments.length;
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (viewportRef.current) {
            if (initialScrollPosition === 'top') {
              viewportRef.current.scrollTop = 0;
            } else {
              viewportRef.current.scrollTop = viewportRef.current.scrollHeight + 9999;
            }
          }
        }, 50);
      });
      return;
    }

    if (comments.length > prevCommentCountRef.current) {
      prevCommentCountRef.current = comments.length;
      // Only auto-scroll down if user is already near bottom (< 200px from bottom)
      const isNearBottom = !viewportRef.current ||
        (viewportRef.current.scrollHeight - viewportRef.current.scrollTop - viewportRef.current.clientHeight < 200);

      if (isNearBottom) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            if (viewportRef.current) {
              viewportRef.current.scrollTop = viewportRef.current.scrollHeight + 9999;
            }
          }, 40);
        });
      }
    } else {
      prevCommentCountRef.current = comments.length;
    }
  }, [comments.length, conversationId]);

  // 2. Notification Event Handler with local filter
  useEffect(() => {
    const handleNotification = async (detail: any) => {
      if (detail) {
        let meta: any = {};
        if (detail.metadata) {
          if (typeof detail.metadata === 'string') {
            try {
              meta = JSON.parse(detail.metadata);
            } catch (err) { }
          } else {
            meta = detail.metadata;
          }
        }

        // Extract conversation ID parameter from the URL path of the link
        let linkId = '';
        if (detail.link) {
          const parts = detail.link.split('/');
          linkId = parts[parts.length - 1] || '';
        }

        const activeId = String(conversationId).toLowerCase();

        console.log('[useChatController] Notification matching debug:', {
          detail,
          meta,
          linkId,
          activeId,
          checks: {
            detailConversationId: detail.conversation_id,
            detailEntityId: detail.entity_id,
            metaConversationId: meta.conversation_id,
            metaEntityId: meta.entity_id,
            linkId: linkId
          }
        });

        const isMatched =
          (detail.conversation_id && String(detail.conversation_id).toLowerCase() === activeId) ||
          (detail.entity_id && String(detail.entity_id).toLowerCase() === activeId) ||
          (meta.conversation_id && String(meta.conversation_id).toLowerCase() === activeId) ||
          (meta.entity_id && String(meta.entity_id).toLowerCase() === activeId) ||
          (linkId && linkId.toLowerCase() === activeId);

        if (isMatched) {
          // If this is a silent_sync event, sync action, or refresh trigger, pull latest comments from server
          if (detail.type === 'silent_sync' || meta.type === 'silent_sync' || detail.action === 'sync') {
            refreshComments();
            return;
          }

          // Operational notification types that belong in Activity Log / Ticket Info, NOT in the chat stream:
          const notifType = String(detail.type || meta.type || '').toLowerCase();
          const notifAction = String(detail.action || meta.action || '').toLowerCase();

          if (
            notifAction === 'message_deleted' ||
            notifType === 'samwad_message_deleted' ||
            notifType === 'message_deleted'
          ) {
            const delId = meta.message_id || meta.id || detail.id;
            if (delId) {
              setComments(prev => prev.filter(m => String(m.id) !== String(delId)));
              deleteMessageFromCache(String(delId)).catch(() => { });
            }
            return;
          }
          const isOperationalEvent =
            notifType === 'ticket_update' ||
            notifType === 'ticket_assigned' ||
            notifType === 'ticket_created' ||
            notifType === 'status_updated' ||
            notifAction === 'status_updated' ||
            notifAction === 'assigned' ||
            notifAction === 'reassigned';

          // Extract content & images
          const rawContent = meta.message?.content || meta.content || detail.content || detail.body || '';
          const msgContent = typeof rawContent === 'string' ? rawContent.trim() : '';
          const msgImages = (meta.images && meta.images.length > 0) ? meta.images : (detail.images && detail.images.length > 0) ? detail.images : [];

          const targetId = meta.message_id || meta.message?.id || meta.id || detail.id || String(Date.now());
          const isMessageUpdateEvent =
            notifAction === 'message_updated' ||
            notifType === 'samwad_message_updated' ||
            notifType === 'message_updated' ||
            meta.is_discarded !== undefined ||
            meta.message?.is_discarded !== undefined;

          // If this is an operational event or has neither content nor images (unless updating an existing message), never construct a blank chat bubble
          if (isOperationalEvent || (!isMessageUpdateEvent && !msgContent && msgImages.length === 0)) {
            return;
          }

          const targetMeta = meta.message?.metadata || meta.metadata || (meta.is_discarded !== undefined ? meta : undefined) || detail.metadata;

          setComments(prev => {
            const exists = prev.find(m => m.id === targetId);
            if (exists) {
              const updatedList = prev.map(m => {
                if (m.id === targetId) {
                  return {
                    ...m,
                    content: msgContent || m.content,
                    images: msgImages.length > 0 ? msgImages : m.images,
                    metadata: {
                      ...m.metadata,
                      ...targetMeta
                    }
                  };
                }
                return m;
              });
              saveMessagesToCache(updatedList, conversationId);
              return updatedList;
            }

            const newMsg: ChatMessage = {
              id: targetId,
              content: msgContent,
              created_at: meta.created_at || detail.created_at || new Date().toISOString(),
              created_by_id: meta.created_by?.id || detail.created_by_id,
              created_by: (meta.created_by && typeof meta.created_by === 'object') ? meta.created_by : (
                (detail.created_by && typeof detail.created_by === 'object') ? detail.created_by : {
                  id: detail.created_by_id || '',
                  name: typeof detail.created_by === 'string' ? detail.created_by : 'System'
                }
              ),
              images: msgImages,
              parent_comment_id: meta.parent_comment_id || detail.parent_comment_id,
              parent_comment: meta.parent_comment || detail.parent_comment,
              metadata: targetMeta
            };
            (newMsg as any).conversation_id = conversationId;

            saveMessagesToCache([newMsg], conversationId);
            return [...prev, newMsg];
          });
        }
      }
    };

    return registerNotificationConsumer('*', handleNotification);
  }, [conversationId]);

  // 3. Monitor scroll height positions
  const handleScroll = () => {
    if (viewportRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = viewportRef.current;
      const isScrolledUp = scrollHeight - scrollTop - clientHeight > 250;
      setShowScrollBottom(isScrolledUp);
    }
  };

  // Init Speech recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = navigator.language || 'en-US';

      rec.onresult = (event: any) => {
        let sessionFinalText = '';
        let sessionInterimText = '';

        for (let i = 0; i < event.results.length; ++i) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (res.isFinal) {
            sessionFinalText += (sessionFinalText ? ' ' : '') + transcript.trim();
          } else {
            sessionInterimText += (sessionInterimText ? ' ' : '') + transcript.trim();
          }
        }

        const base = baseTextRef.current.trim();
        const sessionText = (sessionFinalText + (sessionFinalText && sessionInterimText ? ' ' : '') + sessionInterimText).trim();
        const fullText = base ? (base + ' ' + sessionText) : sessionText;

        if (fullText) {
          setNewComment(fullText);
          // Auto scroll to bottom as text grows during dictation
          requestAnimationFrame(() => {
            setTimeout(() => {
              if (viewportRef.current) {
                viewportRef.current.scrollTop = viewportRef.current.scrollHeight + 9999;
              }
            }, 30);
          });
        }
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setSpeechActive(false);
        shouldSpeechBeActiveRef.current = false;
      };

      rec.onend = () => {
        if (shouldSpeechBeActiveRef.current && isMobileDevice()) {
          try {
            rec.start();
          } catch (err) {
            console.warn('Auto-restart speech recognition failed:', err);
            setSpeechActive(false);
            shouldSpeechBeActiveRef.current = false;
          }
        } else {
          setSpeechActive(false);
        }
      };

      setRecognition(rec);
    }
  }, []);

  const toggleSpeechRecognition = () => {
    if (!recognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (speechActive) {
      shouldSpeechBeActiveRef.current = false;
      recognition.stop();
      setSpeechActive(false);
    } else {
      // Capture the current text before dictation starts as static anchor
      baseTextRef.current = newComment.trim();
      const targetLang = speechLanguage || localStorage.getItem('erp_dictation_lang') || localStorage.getItem('dictation_language') || 'auto';
      recognition.lang = targetLang === 'auto' ? (navigator.language || 'en-US') : targetLang;
      shouldSpeechBeActiveRef.current = true;
      try {
        recognition.start();
        setSpeechActive(true);
      } catch (err) {
        console.warn('Failed to start speech recognition:', err);
        shouldSpeechBeActiveRef.current = false;
      }
    }
  };

  // Audio Recorder voice note integration
  const startAudioRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], `voice_note_${Date.now()}.webm`, { type: 'audio/webm' });
        await handleFilesDirectUpload([file]);
        stream.getTracks().forEach(track => track.stop());
      };
      recorder.start();
      setAudioRecording(true);
      setAudioRecordingPaused(false);
    } catch (err) {
      alert('Unable to access microphone: ' + err);
    }
  };

  const stopAudioRecord = () => {
    if (audioRecorderRef.current && audioRecording) {
      audioRecorderRef.current.stop();
      setAudioRecording(false);
      setAudioRecordingPaused(false);
    }
  };

  const pauseAudioRecord = () => {
    if (audioRecorderRef.current && audioRecording && audioRecorderRef.current.state === 'recording') {
      audioRecorderRef.current.pause();
      setAudioRecordingPaused(true);
    }
  };

  const resumeAudioRecord = () => {
    if (audioRecorderRef.current && audioRecording && audioRecorderRef.current.state === 'paused') {
      audioRecorderRef.current.resume();
      setAudioRecordingPaused(false);
    }
  };

  // Bind camera stream once the video element is mounted in the DOM
  useEffect(() => {
    if (cameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraActive, cameraStream]);

  // Camera capture integration
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode },
        audio: true
      });
      // Mute audio track by default if videoMicMuted is true
      stream.getAudioTracks().forEach(track => {
        track.enabled = !videoMicMuted;
      });
      setCameraStream(stream);
      setCameraActive(true);
    } catch (err) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        stream.getAudioTracks().forEach(track => {
          track.enabled = !videoMicMuted;
        });
        setCameraStream(stream);
        setCameraActive(true);
      } catch (e) {
        alert('Unable to access camera: ' + err);
      }
    }
  };

  const toggleVideoMic = () => {
    setVideoMicMuted(prev => {
      const next = !prev;
      if (cameraStream) {
        cameraStream.getAudioTracks().forEach(track => {
          track.enabled = !next;
        });
      }
      return next;
    });
  };

  const toggleCameraFacing = async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (cameraActive) {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing },
          audio: true
        });
        setCameraStream(stream);
      } catch (err) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          setCameraStream(stream);
        } catch (e) {
          alert('Unable to toggle camera: ' + err);
        }
      }
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    if (videoDrawLoopRef.current) {
      cancelAnimationFrame(videoDrawLoopRef.current);
      videoDrawLoopRef.current = null;
    }
    setCameraActive(false);
    setRecordingVideo(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && cameraStream) {
      const video = videoRef.current;
      const displayWidth = video.clientWidth || video.offsetWidth || 360;
      const displayHeight = video.clientHeight || video.offsetHeight || 640;
      const videoWidth = video.videoWidth || 640;
      const videoHeight = video.videoHeight || 480;

      const displayAspect = displayWidth / displayHeight;
      const videoAspect = videoWidth / videoHeight;

      let sx = 0;
      let sy = 0;
      let sw = videoWidth;
      let sh = videoHeight;

      if (displayAspect < videoAspect) {
        sw = videoHeight * displayAspect;
        sx = (videoWidth - sw) / 2;
      } else {
        sh = videoWidth / displayAspect;
        sy = (videoHeight - sh) / 2;
      }

      const canvas = document.createElement('canvas');
      // Keep output resolution high
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `camera_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
            if (enableImageEditor !== false) {
              setLightboxState({
                isOpen: true,
                url: URL.createObjectURL(file),
                caption: '',
                isComposing: true,
                file,
              });
              stopCamera();
            } else {
              await handleFilesDirectUpload([file]);
              stopCamera();
            }
          }
        }, 'image/jpeg');
      }
    }
  };

  const startVideoRecord = () => {
    if (videoRef.current && cameraStream) {
      const video = videoRef.current;
      const displayWidth = video.clientWidth || video.offsetWidth || 360;
      const displayHeight = video.clientHeight || video.offsetHeight || 640;
      const videoWidth = video.videoWidth || 640;
      const videoHeight = video.videoHeight || 480;

      const displayAspect = displayWidth / displayHeight;
      const videoAspect = videoWidth / videoHeight;

      let sx = 0;
      let sy = 0;
      let sw = videoWidth;
      let sh = videoHeight;

      if (displayAspect < videoAspect) {
        sw = videoHeight * displayAspect;
        sx = (videoWidth - sw) / 2;
      } else {
        sh = videoWidth / displayAspect;
        sy = (videoHeight - sh) / 2;
      }

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');

      const drawFrame = () => {
        if (ctx && videoRef.current) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (facingMode === 'user') {
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(videoRef.current, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
            ctx.restore();
          } else {
            ctx.drawImage(videoRef.current, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
          }
        }
        videoDrawLoopRef.current = requestAnimationFrame(drawFrame);
      };

      videoDrawLoopRef.current = requestAnimationFrame(drawFrame);
      const canvasStream = (canvas as any).captureStream(30);

      // Merge audio track if present and enabled
      const audioTracks = cameraStream.getAudioTracks();
      if (audioTracks.length > 0 && audioTracks[0].enabled) {
        canvasStream.addTrack(audioTracks[0]);
      }

      const recorder = new MediaRecorder(canvasStream);
      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const file = new File([blob], `camera_video_${Date.now()}.webm`, { type: 'video/webm' });
        await handleFilesDirectUpload([file]);
        stopCamera();
      };
      recorder.start();
      setRecordingVideo(true);
    }
  };

  const stopVideoRecord = () => {
    if (mediaRecorderRef.current && recordingVideo) {
      mediaRecorderRef.current.stop();
      setRecordingVideo(false);
    }
    if (videoDrawLoopRef.current) {
      cancelAnimationFrame(videoDrawLoopRef.current);
      videoDrawLoopRef.current = null;
    }
  };

  const handleFilesDirectUpload = async (files: File[]) => {
    setCommentUploading(true);
    try {
      const activeConfig = getActiveConfig();
      let uploaded: ChatMessageImage[] = [];
      if (onFilesUpload) {
        uploaded = await onFilesUpload(files);
      } else {
        for (const file of files) {
          const url = await uploadMediaFile(file, 'comments');
          if (url) {
            uploaded.push({
              url: url,
              name: file.name,
              size: file.size,
              type: file.type
            });
          }
        }
      }
      setUploadedImages(prev => [...prev, ...uploaded]);
    } catch (err) {
      console.error('File upload failed:', err);
    } finally {
      setCommentUploading(false);
    }
  };

  // Send message submit wrapper (Optimistic UI + Background Sync)
  const handleSend = async (e?: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    const textToSend = newComment.trim();
    const imagesToSend = [...uploadedImages];
    const parentReply = replyingTo;

    if (!textToSend && imagesToSend.length === 0) return;

    // 1. Instantly clear input states so composer UI never freezes
    setNewComment('');
    saveDraftToCache(conversationId, '');
    setUploadedImages([]);
    setReplyingTo(null);

    // 2. Create local optimistic message
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      content: textToSend,
      created_at: new Date().toISOString(),
      status: 'sending',
      conversation_id: conversationId,
      parent_comment_id: parentReply?.id || null,
      parent_comment: parentReply,
      created_by_id: currentUserId,
      created_by: {
        id: currentUserId,
        name: 'You'
      },
      images: imagesToSend
    };

    // 3. Immediately show message in UI & save to IndexedDB
    setComments(prev => [...prev, optimisticMsg]);
    saveMessagesToCache([optimisticMsg], conversationId);
    setTimeout(() => scrollToBottom(), 50);

    // 4. Fire background network request without blocking the UI
    finalOnSendMessage(textToSend, parentReply?.id, imagesToSend)
      .then(async (result) => {
        const serverMsg: ChatMessage = {
          ...result,
          images: (result as any)?.images && (result as any).images.length > 0 ? (result as any).images : imagesToSend,
          status: 'sent',
          conversation_id: (result as any).conversation_id || conversationId,
          parent_comment_id: parentReply?.id || (result as any).parent_comment_id,
          parent_comment: parentReply || (result as any).parent_comment
        };
        // Replace optimistic message: match by tempId OR by serverId to avoid duplicates.
        // Also deduplicate: if a message with serverMsg.id already exists (e.g. from notification),
        // remove it first, then replace tempId with the server version.
        setComments(prev => {
          const withoutDupe = prev.filter(m => m.id !== serverMsg.id || m.id === tempId);
          return withoutDupe.map(m => (m.id === tempId ? serverMsg : m));
        });
        // Remove temporary message key from IndexedDB cache so it doesn't persist across reloads
        await deleteMessageFromCache(tempId);
        await saveMessagesToCache([serverMsg], conversationId);
      })
      .catch((err) => {
        console.error('Background message sync failed:', err);
        setComments(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m));
      });
  };

  const sendCustomMessage = async (
    content: string,
    parentId?: string | null,
    images: ChatMessageImage[] = []
  ) => {
    const textToSend = (content || '').trim();
    if (!textToSend && images.length === 0) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      content: textToSend,
      created_at: new Date().toISOString(),
      status: 'sending',
      conversation_id: conversationId,
      parent_comment_id: parentId || null,
      created_by_id: currentUserId,
      created_by: {
        id: currentUserId,
        name: 'You'
      },
      images: images
    };

    setComments(prev => [...prev, optimisticMsg]);
    saveMessagesToCache([optimisticMsg], conversationId);
    setTimeout(() => scrollToBottom(), 50);

    finalOnSendMessage(textToSend, parentId, images)
      .then(async (result) => {
        const serverMsg: ChatMessage = {
          ...result,
          images: (result as any)?.images && (result as any).images.length > 0 ? (result as any).images : images,
          status: 'sent',
          conversation_id: (result as any).conversation_id || conversationId,
          parent_comment_id: parentId || (result as any).parent_comment_id
        };
        setComments(prev => {
          const withoutDupe = prev.filter(m => m.id !== serverMsg.id || m.id === tempId);
          return withoutDupe.map(m => (m.id === tempId ? serverMsg : m));
        });
        await deleteMessageFromCache(tempId);
        await saveMessagesToCache([serverMsg], conversationId);
      })
      .catch((err) => {
        console.error('sendCustomMessage failed:', err);
        setComments(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m));
      });
  };

  const toggleDiscardMessage = async (messageId: string, isDiscarded: boolean) => {
    // 1. Optimistic UI update
    setComments(prev => {
      const updated = prev.map(msg => {
        if (msg.id === messageId) {
          const currentMeta = msg.metadata || {};
          return {
            ...msg,
            metadata: {
              ...currentMeta,
              is_discarded: isDiscarded,
              discarded_at: isDiscarded ? new Date().toISOString() : undefined,
              discarded_by: isDiscarded ? 'You' : undefined
            }
          };
        }
        return msg;
      });
      saveMessagesToCache(updated, conversationId);
      return updated;
    });

    // 2. Call backend PATCH endpoint
    const config = getActiveConfig();
    const token = config.userToken || localStorage.getItem('access_token') || localStorage.getItem('token') || '';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-tenant-code': config.tenantCode || 'platform',
      ...(config.organisationId ? { 'x-organisation-id': config.organisationId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    const rootUrl = config.apiBaseUrl || getBaseUrl() || '';
    let cleanBase = rootUrl.replace(/\/+$/, '');
    if (cleanBase.endsWith('/comments')) {
      cleanBase = cleanBase.substring(0, cleanBase.length - 9);
    }
    const apiBase = cleanBase.includes('/api/v1') ? cleanBase : `${cleanBase}/api/v1`;

    try {
      const discardUrl = `${apiBase}/comments/${messageId}/discard`;
      const res = await axios.patch(discardUrl, { is_discarded: isDiscarded }, { headers });
      if (res.data?.data) {
        const updated = res.data.data;
        const meta = updated.metadata || updated.Metadata;
        if (meta) {
          setComments(prev => {
            const next = prev.map(msg => (msg.id === messageId ? { ...msg, metadata: meta } : msg));
            saveMessagesToCache(next, conversationId);
            return next;
          });
        }
      }
    } catch (err) {
      try {
        const fallbackUrl = `${apiBase}/chat/messages/${messageId}/discard`;
        const res = await axios.patch(fallbackUrl, { is_discarded: isDiscarded }, { headers });
        if (res.data?.data) {
          const updated = res.data.data;
          const meta = updated.metadata || updated.Metadata;
          if (meta) {
            setComments(prev => {
              const next = prev.map(msg => (msg.id === messageId ? { ...msg, metadata: meta } : msg));
              saveMessagesToCache(next, conversationId);
              return next;
            });
          }
        }
      } catch (fallbackErr) {
        console.error('Failed to toggle discard status for message:', fallbackErr);
      }
    }
  };

  return {
    comments,
    newComment,
    setNewComment,
    uploadedImages,
    setUploadedImages,
    commentUploading,
    replyingTo,
    setReplyingTo,
    messagesEndRef,
    viewportRef,
    showScrollBottom,
    setShowScrollBottom,
    cameraActive,
    recordingVideo,
    facingMode,
    toggleCameraFacing,
    videoRef,
    speechActive,
    audioRecording,
    commentFileInputRef,
    scrollToBottom,
    handleScroll,
    toggleSpeechRecognition,
    startCamera,
    stopCamera,
    capturePhoto,
    startVideoRecord,
    stopVideoRecord,
    startAudioRecord,
    stopAudioRecord,
    handleSend,
    handleFilesDirectUpload,
    recordingTime,
    maxVideoDurationSeconds,
    speechLanguage,
    setSpeechLanguage,
    audioRecordingPaused,
    pauseAudioRecord,
    resumeAudioRecord,
    videoMicMuted,
    toggleVideoMic,
    refreshComments,
    toggleDiscardMessage,
    sendCustomMessage,
    enableImageEditor,
    enableDocumentViewer,
    lightboxState,
    setLightboxState
  };
}
