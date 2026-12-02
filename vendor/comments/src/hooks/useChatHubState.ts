import { useState, useEffect, useRef } from 'react';
import { openEventStreamDB, uploadMediaFile, getCurrentUser, formatTime, registerNotificationConsumer } from '@geeksman/core-ui';
import { useNotification } from '@geeksman/notification';
import { commentsClient } from '../api/commentsClient';
import { useStaffDirectory } from './useStaffDirectory';
import { ChatChannel, ChatMessageItem, StaffMember, ChatHubProps } from '../components/ChatHub.types';

function openChatDB(dbName: string = 'GeeksmanErpLocalStore'): Promise<IDBDatabase> {
  return openEventStreamDB();
}

async function saveCachedChannels(channels: any[], dbName: string): Promise<void> {
  try {
    const db = await openChatDB(dbName);
    const tx = db.transaction('channels', 'readwrite');
    const store = tx.objectStore('channels');
    for (const chan of channels) {
      store.put(chan);
    }
  } catch (e) {
    console.error('Failed to save cached channels', e);
  }
}

async function getCachedChannels(dbName: string): Promise<any[]> {
  try {
    const db = await openChatDB(dbName);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('channels', 'readonly');
      const store = tx.objectStore('channels');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('Failed to get cached channels', e);
    return [];
  }
}

async function saveCachedMessages(messages: any[], dbName: string): Promise<void> {
  try {
    const db = await openChatDB(dbName);
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');
    for (const msg of messages) {
      store.put(msg);
    }
  } catch (e) {
    console.error('Failed to save cached messages', e);
  }
}

async function getCachedMessages(channelId: string, dbName: string): Promise<any[]> {
  try {
    const db = await openChatDB(dbName);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('messages', 'readonly');
      const store = tx.objectStore('messages');
      const index = store.index('channelId');
      const request = index.getAll(IDBKeyRange.only(channelId));
      request.onsuccess = () => {
        const sorted = (request.result || []).sort((a: any, b: any) => {
          return a.id.localeCompare(b.id);
        });
        resolve(sorted);
      };
    });
  } catch (e) {
    console.error('Failed to get cached messages', e);
    return [];
  }
}

async function deleteCachedMessagesForChannel(channelId: string, dbName: string): Promise<void> {
  try {
    const db = await openChatDB(dbName);
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');
    const index = store.index('channelId');
    const request = index.getAll(IDBKeyRange.only(channelId));
    request.onsuccess = () => {
      const msgs = request.result || [];
      for (const m of msgs) {
        store.delete(m.id);
      }
    };
  } catch (e) {
    console.error('Failed to delete cached messages for channel', e);
  }
}

async function deleteCachedChannel(channelId: string, dbName: string): Promise<void> {
  try {
    const db = await openChatDB(dbName);
    const tx = db.transaction(['channels', 'messages'], 'readwrite');
    tx.objectStore('channels').delete(channelId);
    const msgStore = tx.objectStore('messages');
    const index = msgStore.index('channelId');
    const request = index.getAll(IDBKeyRange.only(channelId));
    request.onsuccess = () => {
      const msgs = request.result || [];
      for (const m of msgs) {
        msgStore.delete(m.id);
      }
    };
  } catch (e) {
    console.error('Failed to delete cached channel', e);
  }
}

async function clearAllCachedChatData(dbName: string): Promise<void> {
  try {
    const db = await openChatDB(dbName);
    const tx = db.transaction(['channels', 'messages'], 'readwrite');
    tx.objectStore('channels').clear();
    tx.objectStore('messages').clear();
  } catch (e) {
    console.error('Failed to clear all cached chat data', e);
  }
}

export function useChatHubState({
  dbName = 'GeeksmanErpLocalStore',
  enableParticipantSearch = true,
  enableGroupCreation = true,
  pinLatestNotification = false,
  allowedTabs = ['direct', 'groups', 'directory'],
  onSearchParticipants,
  onCreateGroup,
  onResolveParticipants,
  notificationFilter
}: ChatHubProps) {
  let sseActive = false;
  let registerListener: any = null;
  let markAsRead: any = null;
  let notifications: any[] = [];
  try {
    const notif = useNotification();
    sseActive = notif.sseActive;
    registerListener = notif.registerListener;
    markAsRead = notif.markAsRead;
    notifications = notif.notifications || [];
  } catch (e) {
    // Context fallback
  }

  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [messages, setMessages] = useState<Record<string, ChatMessageItem[]>>({});
  const [activeTab, setActiveTab] = useState<'direct' | 'groups' | 'directory' | 'notifications'>('direct');

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const user = getCurrentUser();
    if (user?.userId) return String(user.userId);
    return '';
  });

  useEffect(() => {
    const user = getCurrentUser();
    if (user?.userId) {
      setCurrentUserId(String(user.userId));
    }
  }, []);

  const isAdmin = (() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const roles = payload.roles || [];
        return roles.includes('platform-admin') || roles.includes('ADMIN') || payload.email === 'admin@geeksman.com';
      } catch (e) {
        return false;
      }
    }
    return false;
  })();

  const [inputMessage, setInputMessage] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [selectedStaffMembers, setSelectedStaffMembers] = useState<string[]>([]);
  const { staffList, setStaffList, fetchStaff } = useStaffDirectory(onSearchParticipants);
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [startingChatWith, setStartingChatWith] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [creatingGroup, setCreatingGroup] = useState(false);

  const [mentionSearch, setMentionSearch] = useState<string | null>(null);
  const [activeReceiptsMsgId, setActiveReceiptsMsgId] = useState<string | null>(null);
  const [activeToast, setActiveToast] = useState<{ senderName: string, content: string } | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [showClearConfirmModal, setShowClearConfirmModal] = useState<boolean>(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState<boolean>(false);
  const [showAdminMenu, setShowAdminMenu] = useState<boolean>(false);
  const [adminActionModal, setAdminActionModal] = useState<'clear_all' | 'delete_all' | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const handleClearChatHistory = async () => {
    if (!activeChannelId) return;
    setActionLoading(true);
    try {
      await commentsClient.delete(`/chat/rooms/${activeChannelId}/messages`);
      setMessages(prev => ({ ...prev, [activeChannelId]: [] }));
      await deleteCachedMessagesForChannel(activeChannelId, dbName);
      setShowClearConfirmModal(false);
      setActionNotice('Chat message history cleared successfully.');
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      console.error('Failed to clear chat history', err);
      setChatError(err.response?.data?.error?.message || err.message || 'Failed to clear chat history');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteChatRoom = async () => {
    if (!activeChannelId) return;
    setActionLoading(true);
    try {
      await commentsClient.delete(`/chat/rooms/${activeChannelId}`);
      await deleteCachedChannel(activeChannelId, dbName);
      setChannels(prev => prev.filter(c => c.id !== activeChannelId));
      setMessages(prev => {
        const next = { ...prev };
        delete next[activeChannelId];
        return next;
      });
      setActiveChannelId('');
      setShowDeleteConfirmModal(false);
      setActionNotice('Chat room and all its messages have been deleted.');
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      console.error('Failed to delete chat room', err);
      setChatError(err.response?.data?.error?.message || err.message || 'Failed to delete chat room');
    } finally {
      setActionLoading(false);
    }
  };

  const prevRoomsRef = useRef<any[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      // Audio context restricted or unavailable
    }
  };

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => { });
    }
  }, []);

  useEffect(() => {
    if (activeToast) {
      playNotificationSound();
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(activeToast.senderName, {
          body: activeToast.content,
          icon: '/favicon.ico'
        });
      }
      const t = setTimeout(() => setActiveToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [activeToast]);

  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const activeChannel = channels.find(c => c.id === activeChannelId);

  const fetchRooms = async () => {
    try {
      const res = await commentsClient.get('/chat/rooms');
      if (res.data?.data && Array.isArray(res.data.data)) {
        const previous = prevRoomsRef.current;
        const fetchedChannels = res.data.data.map((r: any) => ({
          id: r.id || r.ID,
          name: r.name || r.Title || 'General Staff',
          isGroup: r.conversation_type !== 'direct',
          membersCount: r.members_count || 1,
          unreadCount: r.unread_count || 0,
          lastMessage: r.last_message || r.description || '',
          lastMessageTime: r.last_message_time || '',
          avatarColor: r.avatar_color || '#3b82f6'
        }));

        if (previous.length > 0) {
          for (const chan of fetchedChannels) {
            const prevChan = previous.find(p => p.id === chan.id);
            if (prevChan) {
              if (chan.unreadCount > prevChan.unreadCount) {
                if (activeChannelId !== chan.id) {
                  setActiveToast({
                    senderName: chan.name,
                    content: chan.lastMessage || 'New message received'
                  });
                }
              }
            }
          }
        }
        prevRoomsRef.current = fetchedChannels;

        setChannels(fetchedChannels);
        saveCachedChannels(fetchedChannels, dbName);
        if (fetchedChannels.length > 0 && !activeChannelId && !isMobileView) {
          setActiveChannelId(fetchedChannels[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch rooms', err);
    }
  };

  const handleAdminClearAll = async () => {
    setActionLoading(true);
    try {
      await commentsClient.delete('/chat/messages');
      setMessages({});
      const db = await openChatDB(dbName);
      const tx = db.transaction('messages', 'readwrite');
      tx.objectStore('messages').clear();
      setAdminActionModal(null);
      await fetchRooms();
      setActionNotice('All chat messages across all rooms have been cleared.');
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      console.error('Failed to clear all messages', err);
      setChatError(err.response?.data?.error?.message || err.message || 'Failed to clear all messages');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdminDeleteAll = async () => {
    setActionLoading(true);
    try {
      await commentsClient.delete('/chat/rooms');
      setChannels([]);
      setMessages({});
      setActiveChannelId('');
      await clearAllCachedChatData(dbName);
      setAdminActionModal(null);
      setActionNotice('All chat rooms and messages have been permanently deleted.');
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      console.error('Failed to delete all chat rooms', err);
      setChatError(err.response?.data?.error?.message || err.message || 'Failed to delete all chat rooms');
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (onSearchParticipants) {
      fetchStaff(staffSearchQuery || searchQuery);
    }
  }, [staffSearchQuery, searchQuery]);

  useEffect(() => {
    const loadChannelsFromCache = async () => {
      const cached = await getCachedChannels(dbName);
      if (cached && cached.length > 0) {
        setChannels(cached);
      }
      fetchRooms();
    };
    loadChannelsFromCache();
    fetchStaff();
  }, []);

  const fetchMessages = async () => {
    if (!activeChannelId) return;
    try {
      const res = await commentsClient.get(`/chat/rooms/${activeChannelId}/messages`);
      if (res.data?.data && Array.isArray(res.data.data)) {
        const fetchedMsgs: ChatMessageItem[] = res.data.data.map((m: any) => ({
          id: m.id || m.ID,
          channelId: activeChannelId,
          senderId: m.created_by_id || m.CreatedByID || (typeof m.created_by === 'object' ? m.created_by?.id : '') || 'staff',
          senderName: m.sender_name || (typeof m.created_by === 'object' ? (m.created_by?.name || m.created_by?.display_name || m.created_by?.String) : m.created_by) || (typeof m.CreatedBy === 'object' ? (m.CreatedBy?.name || m.CreatedBy?.String) : m.CreatedBy) || 'Staff Member',
          senderRole: m.sender_role || 'Staff',
          content: m.content || m.Content,
          attachments: m.attachments || m.Attachments || [],
          timestamp: m.timestamp || formatTime(m.CreatedAt || Date.now()),
          receipts: m.receipts || [],
          isSelf: (m.created_by_id || m.CreatedByID) === currentUserId
        }));
        setMessages(prev => ({
          ...prev,
          [activeChannelId]: fetchedMsgs
        }));
        saveCachedMessages(fetchedMsgs, dbName);

        setChannels(prev => {
          const updated = prev.map(c => c.id === activeChannelId ? { ...c, unreadCount: 0 } : c);
          saveCachedChannels(updated, dbName);
          return updated;
        });

        if (markAsRead && Array.isArray(notifications)) {
          notifications.forEach((n: any) => {
            if (!n.is_read) {
              let meta: any = {};
              try {
                if (n.metadata) meta = JSON.parse(n.metadata);
              } catch (e) { }
              const isMatch = (
                meta?.conversation_id === activeChannelId ||
                meta?.entity_id === activeChannelId ||
                (n.link && n.link.includes(activeChannelId)) ||
                (n.type === 'new_chat' && (meta?.conversation_id === activeChannelId || meta?.entity_id === activeChannelId))
              );
              if (isMatch) {
                markAsRead(n.id).catch(() => { });
              }
            }
          });
        }

        commentsClient.post(`/chat/rooms/${activeChannelId}/read`).catch(err => {
          console.error('Failed to mark room as read', err);
        });
      }
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  };

  const handleSelectChannel = (channelId: string) => {
    setActiveChannelId(channelId);

    setChannels(prev => {
      const updated = prev.map(c => c.id === channelId ? { ...c, unreadCount: 0 } : c);
      saveCachedChannels(updated, dbName);
      return updated;
    });

    if (markAsRead && Array.isArray(notifications)) {
      notifications.forEach((n: any) => {
        if (!n.is_read) {
          let meta: any = {};
          try {
            if (n.metadata) meta = JSON.parse(n.metadata);
          } catch (e) { }
          const isMatch = (
            meta?.conversation_id === channelId ||
            meta?.entity_id === channelId ||
            (n.link && n.link.includes(channelId)) ||
            (n.type === 'new_chat' && (meta?.conversation_id === channelId || meta?.entity_id === channelId))
          );
          if (isMatch) {
            markAsRead(n.id).catch(() => { });
          }
        }
      });
    }

    commentsClient.post(`/chat/rooms/${channelId}/read`).catch(err => {
      console.error('Failed to mark room as read', err);
    });
  };

  useEffect(() => {
    const loadMessagesFromCache = async () => {
      if (!activeChannelId) return;
      const cached = await getCachedMessages(activeChannelId, dbName);
      if (cached && cached.length > 0) {
        setMessages(prev => ({
          ...prev,
          [activeChannelId]: cached
        }));
      }
      fetchMessages();
    };
    loadMessagesFromCache();
  }, [activeChannelId]);

  const activeChannelIdRef = useRef(activeChannelId);
  useEffect(() => {
    activeChannelIdRef.current = activeChannelId;
    (window as any).activeChatId = activeChannelId || null;
    return () => {
      (window as any).activeChatId = null;
    };
  }, [activeChannelId]);

  useEffect(() => {
    const filterFn = notificationFilter || ((n: any) => {
      let meta: any = {};
      try {
        if (n.metadata) meta = JSON.parse(n.metadata);
      } catch (e) { }
      return (
        n.entity_name === 'staff_chat' ||
        meta?.entity_name === 'staff_chat' ||
        n.type === 'chat_reply' ||
        n.type === 'new_chat' ||
        n.type === 'silent_sync' ||
        n.type === 'comment' ||
        (n.link && n.link.toLowerCase().includes('chat'))
      );
    });

    if (registerListener) {
      const unsubscribe = registerListener(
        filterFn,
        () => {
          fetchRooms();
          if (activeChannelIdRef.current) {
            fetchMessages();
          }
        }
      );
      return unsubscribe;
    } else {
      const handleNotification = (notif: any) => {
        if (notif && filterFn(notif)) {
          fetchRooms();
          if (activeChannelIdRef.current) {
            fetchMessages();
          }
        }
      };
      return registerNotificationConsumer('*', handleNotification);
    }
  }, [registerListener, notificationFilter]);

  useEffect(() => {
    if (sseActive) return;

    const timer = setInterval(() => {
      fetchRooms();
      if (activeChannelIdRef.current) {
        fetchMessages();
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [sseActive]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || creatingGroup) return;

    const groupName = newGroupName.trim();
    const groupDesc = newGroupDescription.trim();
    const members = selectedStaffMembers;

    setCreatingGroup(true);
    setChatError(null);
    try {
      let newRoom;
      if (onCreateGroup) {
        newRoom = await onCreateGroup(groupName, groupDesc, members);
      } else {
        const res = await commentsClient.post('/chat/rooms', {
          name: groupName,
          description: groupDesc,
          members,
          conversation_type: 'group'
        });
        newRoom = res.data?.data;
      }
      if (newRoom) {
        const newChan: ChatChannel = {
          id: newRoom.id || newRoom.ID,
          name: newRoom.name || groupName,
          description: newRoom.description || groupDesc || 'Custom staff group channel',
          isGroup: true,
          membersCount: members.length + 1,
          unreadCount: 0,
          lastMessage: 'Group channel created',
          lastMessageTime: 'Just now',
          avatarColor: '#4f46e5'
        };
        setChannels(prev => [newChan, ...prev]);
        setActiveChannelId(newChan.id);
        setShowCreateGroupModal(false);
        setNewGroupName('');
        setNewGroupDescription('');
        setSelectedStaffMembers([]);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to create group. Please try again.';
      setChatError(msg);
      console.error('Failed to create group room', err);
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleStartDirectChat = async (staff: StaffMember) => {
    if (startingChatWith) return;
    setStartingChatWith(staff.id);
    setChatError(null);
    try {
      const res = await commentsClient.post('/chat/rooms', {
        name: staff.name,
        description: `Direct conversation with ${staff.name}`,
        members: [staff.id],
        conversation_type: 'direct'
      });
      if (res.data?.data) {
        const newRoom = res.data.data;
        const newChan: ChatChannel = {
          id: newRoom.id || newRoom.ID,
          name: staff.name,
          description: `Direct conversation with ${staff.name}`,
          isGroup: false,
          membersCount: 2,
          unreadCount: 0,
          lastMessage: newRoom.description || `Direct conversation with ${staff.name}`,
          lastMessageTime: 'Just now',
          avatarColor: '#10b981'
        };
        setChannels(prev => {
          if (prev.some(c => c.id === newChan.id)) return prev;
          return [newChan, ...prev];
        });
        setActiveChannelId(newChan.id);
        setSearchQuery('');
        setShowCreateGroupModal(false);
        setSelectedStaffMembers([]);
        setStaffSearchQuery('');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to start chat. Please try again.';
      setChatError(msg);
      console.error('Failed to start direct chat', err);
    } finally {
      setStartingChatWith(null);
    }
  };

  const isNotificationChannel = (c: ChatChannel) => {
    const nameLower = c.name.toLowerCase();
    return nameLower.includes('notification') || nameLower.includes('system') || nameLower.includes('alert') || (c as any).isNotification === true;
  };

  useEffect(() => {
    if (allowedTabs && allowedTabs.length > 0 && !allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0]);
    }
  }, [allowedTabs, activeTab]);

  const [matchingMessageChannels, setMatchingMessageChannels] = useState<string[]>([]);

  useEffect(() => {
    const searchMessagesInDB = async () => {
      if (!searchQuery.trim()) {
        setMatchingMessageChannels([]);
        return;
      }
      try {
        const db = await openChatDB(dbName);
        const tx = db.transaction('messages', 'readonly');
        const store = tx.objectStore('messages');
        const request = store.getAll();
        request.onsuccess = () => {
          const allMsgs = request.result || [];
          const matchedIds = allMsgs
            .filter(m => m.content && m.content.toLowerCase().includes(searchQuery.toLowerCase()))
            .map(m => m.channelId);
          setMatchingMessageChannels(Array.from(new Set(matchedIds)));
        };
      } catch (e) {
        console.error('Failed to search messages in IndexedDB', e);
      }
    };

    const delayDebounce = setTimeout(() => {
      searchMessagesInDB();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, dbName]);

  const tabChannels = channels.filter(c => {
    if (activeTab === 'notifications') {
      return isNotificationChannel(c);
    } else if (activeTab === 'groups') {
      return c.isGroup && !isNotificationChannel(c);
    } else {
      return !c.isGroup && !isNotificationChannel(c);
    }
  });

  const filteredChannels = tabChannels.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    matchingMessageChannels.includes(c.id)
  );

  let sortedChannels = [...filteredChannels];
  if (pinLatestNotification) {
    const notificationIndex = sortedChannels.findIndex(isNotificationChannel);
    if (notificationIndex > -1) {
      const [pinned] = sortedChannels.splice(notificationIndex, 1);
      sortedChannels.unshift(pinned);
    }
  }

  const directorySearchResults = searchQuery.trim()
    ? staffList.filter(st =>
      st.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !channels.some(c => c.name.toLowerCase() === st.name.toLowerCase())
    )
    : [];

  const filteredStaffList = staffList.filter(st => st.name.toLowerCase().includes(staffSearchQuery.toLowerCase()));

  return {
    channels,
    setChannels,
    activeChannelId,
    setActiveChannelId,
    activeChannel,
    messages,
    setMessages,
    activeTab,
    setActiveTab,
    currentUserId,
    isAdmin,
    inputMessage,
    setInputMessage,
    pendingAttachments,
    setPendingAttachments,
    searchQuery,
    setSearchQuery,
    sortedChannels,
    directorySearchResults,
    showCreateGroupModal,
    setShowCreateGroupModal,
    newGroupName,
    setNewGroupName,
    newGroupDescription,
    setNewGroupDescription,
    selectedStaffMembers,
    setSelectedStaffMembers,
    filteredStaffList,
    staffSearchQuery,
    setStaffSearchQuery,
    creatingGroup,
    chatError,
    setChatError,
    startingChatWith,
    handleStartDirectChat,
    handleCreateGroup,
    handleClearChatHistory,
    handleDeleteChatRoom,
    handleAdminClearAll,
    handleAdminDeleteAll,
    handleSelectChannel,
    showClearConfirmModal,
    setShowClearConfirmModal,
    showDeleteConfirmModal,
    setShowDeleteConfirmModal,
    showAdminMenu,
    setShowAdminMenu,
    adminActionModal,
    setAdminActionModal,
    actionLoading,
    activeToast,
    setActiveToast,
    actionNotice,
    isMobileView
  };
}

