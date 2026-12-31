import { generateTempMessageId } from '../utils/tempMessageId';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast, getCurrentUser, apiClient, useTenantUsers, preloadMediaBatch } from '@geeksman/core-ui';
import { getSamwadAgent, isAllowedSamwadAgent } from '../agents/registry';
import { SamwadAgent, SamwadAgentContext } from '../agents/types';
import { useLiveMessages } from './useLiveMessages';
import { useSamwadApi } from './useSamwadApi';
import {
  getCachedMessages,
  insertCachedMessage,
  deleteCachedMessage,
  saveCachedMessages,
  deleteCachedMessagesForThread,
  queueOutboxMessage,
  removeOutboxMessage,
  recordOutboxSendFailure,
  getPendingOutboxMessages,
  retryFailedOutboxMessages,
  flushOutbox,
  subscribeToSamwadDB,
  type OutboxMessage,
} from '../store/samwadStore';
import { resolveChannelTarget } from '../utils/channelUtils';
import type { GroupMemberItem } from '@geeksman/comments';

export function mapServerMessageToAgentChatMessage(m: any, conversationId: string) {
  let meta = m.metadata;
  if (typeof meta === 'string') {
    try { meta = JSON.parse(meta); } catch { }
  }

  const rawPhotos = meta?.photos || m.photos;
  let photoList: string[] = [];
  if (Array.isArray(rawPhotos)) {
    photoList = rawPhotos.filter(Boolean);
  } else if (typeof rawPhotos === 'string' && rawPhotos.trim()) {
    try {
      const parsed = JSON.parse(rawPhotos);
      if (Array.isArray(parsed)) photoList = parsed.filter(Boolean);
      else photoList = [rawPhotos.trim()];
    } catch {
      photoList = [rawPhotos.trim()];
    }
  }
  const fallbackMedia = (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl;
  if (fallbackMedia && !photoList.includes(fallbackMedia)) {
    photoList.push(fallbackMedia);
  }

  const rawBalancePhotos = meta?.balance_photos || (meta as any)?.balance_stock_proof || m.balance_photos;
  let balancePhotoList: string[] = [];
  if (Array.isArray(rawBalancePhotos)) {
    balancePhotoList = rawBalancePhotos.filter(Boolean);
  } else if (typeof rawBalancePhotos === 'string' && rawBalancePhotos.trim()) {
    try {
      const parsed = JSON.parse(rawBalancePhotos);
      if (Array.isArray(parsed)) balancePhotoList = parsed.filter(Boolean);
      else balancePhotoList = [rawBalancePhotos.trim()];
    } catch {
      balancePhotoList = [rawBalancePhotos.trim()];
    }
  }

  const contentText = (typeof m.text === 'object' ? m.text?.String : m.text) || m.content || m.message || '';

  // Fallback regex parsers for content text
  const balMatch = contentText ? contentText.match(/•\s*\*Running Balance\*:\s*([0-9.,]+)/i) : null;
  const refMatch = contentText ? contentText.match(/•\s*\*Ref\*:\s*([^\n\r]+)/i) : null;
  const narrMatch = contentText ? contentText.match(/_[“"]([^”"]+)[”"]_/) : null;
  const itemMatch = contentText ? contentText.match(/(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+[A-Za-z0-9_\-\(\)\* ]+?\s+of\s+([^\n\r(]+?)(?:\s*\(Batch:|\s*\n|$)/i) : null;
  const qtyMatch = contentText ? contentText.match(/(?:Added|Deducted|Transferred)\s*([+\-]?\d+(?:\.\d+)?)/i) : null;
  const unitMatch = contentText ? contentText.match(/(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+([A-Za-z0-9_\-\(\)\* ]+?)(?:\s+of|\s+from|\s+to|\n|$)/i) : null;

  const resolvedRunningBalance = meta?.running_balance ?? m.running_balance ?? (balMatch ? parseFloat(balMatch[1].replace(/,/g, '')) : undefined);
  const resolvedItemName = meta?.item_name || m.item_name || (meta as any)?.product_name || (m as any)?.product_name || (itemMatch ? itemMatch[1].trim() : undefined);
  const resolvedRef = meta?.reference_number || meta?.reference || m.reference_number || (m as any)?.reference || (refMatch ? refMatch[1].replace(/[`*]/g, '').trim() : undefined);
  const resolvedNarration = meta?.narration || m.narration || (narrMatch ? narrMatch[1].trim() : undefined);
  const resolvedQuantity = meta?.quantity ?? m.quantity ?? (qtyMatch ? Math.abs(parseFloat(qtyMatch[1])) : undefined);
  const resolvedUnit = meta?.unit_name || m.unit_name || meta?.unit || m.unit || (unitMatch ? unitMatch[1].trim() : undefined);

  return {
    id: m.id || m.ID,
    type: m.type || (meta?.type === 'stock_voucher' || meta?.operation || m.operation || meta?.voucher_number || m.voucher_number ? 'stock_voucher' : 'text'),
    conversation_id: conversationId,
    sender_id: m.sender_id || m.created_by_id || 'usr-other',
    sender_name: m.sender_name || m.created_by || 'Colleague',
    content: contentText,
    media_url: fallbackMedia || photoList[0],
    media_type: (typeof m.media_type === 'object' ? m.media_type?.String : m.media_type) || m.mediaType,
    metadata: meta,
    photos: photoList,
    balance_photos: balancePhotoList,
    voucher_number: meta?.voucher_number || m.voucher_number,
    operation: meta?.operation || m.operation,
    variant_id: meta?.variant_id || m.variant_id,
    item_name: resolvedItemName,
    sku_code: meta?.sku_code || m.sku_code,
    quantity: resolvedQuantity,
    unit_name: resolvedUnit,
    batch_code: meta?.batch_code || m.batch_code,
    running_balance: resolvedRunningBalance,
    reference_number: resolvedRef,
    narration: resolvedNarration,
    location_id: meta?.location_id || m.location_id,
    location_name: meta?.location_name || m.location_name,
    destination_location_id: meta?.destination_location_id || m.destination_location_id,
    destination_location_name: meta?.destination_location_name || m.destination_location_name,
    recorded_by: meta?.recorded_by || m.recorded_by,
    created_at: m.created_at || m.CreatedAt || new Date().toISOString(),
    status: ('sent' as const),
    reply_to: m.reply_to,
  };
}

function preloadAgentMessageMedia(msgs: any[]): void {
  const urls: string[] = [];
  for (const m of msgs) {
    if (!m) continue;
    if (m.media_url) urls.push(String(m.media_url));
    if (m.sender_avatar) urls.push(String(m.sender_avatar));
    if (Array.isArray(m.photos)) urls.push(...m.photos.map(String));
    if (Array.isArray(m.balance_photos)) urls.push(...m.balance_photos.map(String));
    const meta = m.metadata;
    if (meta && typeof meta === 'object') {
      if (Array.isArray(meta.photos)) urls.push(...meta.photos.map(String));
      if (Array.isArray(meta.balance_photos)) urls.push(...meta.balance_photos.map(String));
      if (meta.media_url) urls.push(String(meta.media_url));
    }
  }
  const clean = urls.filter(Boolean);
  if (clean.length > 0) {
    preloadMediaBatch(clean);
  }
}

export function useAgentRoom(overrideAgentId?: string) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = getCurrentUser();

  const isTargetingAgent = Boolean(
    id ||
    (overrideAgentId && (
      overrideAgentId.startsWith('agent-') ||
      overrideAgentId.startsWith('thr-agent-') ||
      getSamwadAgent(overrideAgentId.replace(/^(thr-|agent-)/, '')) !== undefined ||
      getSamwadAgent(overrideAgentId) !== undefined
    ))
  );

  const agentId = isTargetingAgent ? (overrideAgentId || id || 'agent-stock') : 'agent-stock';
  const cleanAgentId = agentId.replace(/^(thr-|agent-)/, '');
  const canonicalAgentId = `agent-${cleanAgentId}`;

  // Resolve agent metadata from registry
  const agent: SamwadAgent = useMemo(() => {
    const found = getSamwadAgent(agentId) || getSamwadAgent(cleanAgentId);
    let resolved = found;

    if (!resolved) {
      // Fallback default Stock Agent if not yet registered by peer package
      resolved = {
        id: canonicalAgentId,
        slug: cleanAgentId || 'stock',
        name: cleanAgentId === 'stock' ? 'Agent Stock' : `Agent ${cleanAgentId.toUpperCase()}`,
        description: 'Official verified operations assistant',
        subtitle: 'Live Stock & Ledger Assistant',
        isVerified: true,
        isPinned: true,
        avatarBg: '#FFFFFF',
        searchPlaceholder: 'Ask Stock Agent or Search...',
        tabs: [
          {
            id: 'chat',
            label: 'CHAT',
            component: () => null,
          },
          {
            id: 'stock_ledger',
            label: 'STOCK & LEDGER',
            component: () => null,
          },
        ],
        quickPrompts: [],
      };
    }

    // Safety adapter: ensure agent.tabs is always a valid non-empty array
    if (!resolved.tabs || resolved.tabs.length === 0) {
      const Comp = (resolved as any).component;
      resolved = {
        ...resolved,
        tabs: [
          {
            id: 'workspace',
            label: (resolved.name || 'WORKSPACE').toUpperCase(),
            component: ({ agent: ag, context: ctx, onBack, isMobile }: any) => {
              if (!Comp) return null;
              return typeof Comp === 'function'
                ? Comp({ agent: ag, context: ctx, onBack, isMobile })
                : null;
            },
          },
        ],
      };
    }

    return resolved;
  }, [agentId, cleanAgentId, canonicalAgentId]);

  // Active Tab State (Default to first tab safely)
  const [activeTabId, setActiveTabId] = useState<string>(
    agent.tabs?.[0]?.id || 'workspace'
  );

  // Shared Agent Execution Context with stable primitive dependencies
  const currentUserId = currentUser.userId || '';
  const tenantCode =
    (typeof window !== 'undefined'
      ? localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code')
      : '') ||
    currentUser.tenantCode ||
    '';
  const businessCode = (currentUser as any).businessCode || (typeof window !== 'undefined' ? localStorage.getItem('business_code') : '') || '';
  const userEmail = currentUser.userEmail || '';

  // Guard: if agent is not enabled for this workspace (e.g. non-stock agents in A3pl), redirect cleanly
  useEffect(() => {
    if (!isTargetingAgent) return;

    if (!isAllowedSamwadAgent(cleanAgentId, tenantCode)) {
      showToast('This assistant is not enabled for your workspace', 'warning');
      if (id) {
        navigate('/?tab=chats', { replace: true });
      }
    }
  }, [isTargetingAgent, id, cleanAgentId, tenantCode, navigate, showToast]);

  // Synchronize active tab whenever agent changes
  useEffect(() => {
    if (agent.tabs && agent.tabs.length > 0) {
      const tabExists = agent.tabs.some((t) => t.id === activeTabId);
      if (!tabExists) {
        setActiveTabId(agent.tabs[0].id);
      }
    }
  }, [agent, activeTabId]);

  // Active Warehouse / Location Context
  const [activeLocationId, setActiveLocationId] = useState<string>('');

  // Active Modal / Drawer State
  const [activeDrawer, setActiveDrawer] = useState<{ id: string; payload?: any } | null>(null);

  const openDrawer = useCallback((drawerId: string, payload?: any) => {
    setActiveDrawer({ id: drawerId, payload });
  }, []);

  const closeDrawer = useCallback(() => {
    setActiveDrawer(null);
  }, []);

  const context: SamwadAgentContext = useMemo(
    () => ({
      agentId: canonicalAgentId,
      tenantCode,
      businessCode,
      userEmail,
      currentUserId,
      navigate,
      showToast,
      activeLocationId,
      setActiveLocationId,
      openDrawer,
    }),
    [canonicalAgentId, tenantCode, businessCode, userEmail, currentUserId, navigate, showToast, activeLocationId, openDrawer]
  );

  // Participant management state
  const [members, setMembers] = useState<GroupMemberItem[]>([]);
  const [staffList, setStaffList] = useState<Array<{ id: string; name: string; role?: string; branch?: string; branchCode?: string; avatarText?: string; avatarBg?: string; principalType?: 'user' | 'team'; memberNames?: string[] }>>([]);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [participantsLoaded, setParticipantsLoaded] = useState(false);

  const joinStorageKey = useMemo(() => {
    const idKey = currentUserId || userEmail || 'self';
    return `samwad_agent_joined_${canonicalAgentId}_${idKey}`;
  }, [canonicalAgentId, currentUserId, userEmail]);

  const dismissStorageKey = useMemo(() => {
    const idKey = currentUserId || userEmail || 'self';
    return `samwad_agent_dismissed_${canonicalAgentId}_${idKey}`;
  }, [canonicalAgentId, currentUserId, userEmail]);

  const [hasDismissedJoinPrompt, setHasDismissedJoinPrompt] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const key = `samwad_agent_dismissed_${canonicalAgentId}_${currentUserId || userEmail || 'self'}`;
    const dismissed = sessionStorage.getItem(key) || localStorage.getItem(key);
    return Boolean(dismissed);
  });

  const isJoinedInStorage = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(joinStorageKey) === 'true';
  }, [joinStorageKey]);

  const { fetchUsers } = useTenantUsers();
  const { addParticipant, removeParticipant } = useSamwadApi();

  // Load participants and staff directory for the agent-stock thread
  const fetchParticipants = useCallback(async () => {
    if (agent.hideParticipants || canonicalAgentId === 'agent-system') {
      setMembers([]);
      setParticipantsLoaded(true);
      return;
    }
    try {
      const res = await apiClient.get(`/samwad/threads/${canonicalAgentId}/participants`);
      const rawParts: any[] = res?.data?.data || res?.data?.items || [];
      const currentSessionUser = getCurrentUser();
      const currId = (currentSessionUser.userId || currentUserId || '').toLowerCase();
      const currEmail = (currentSessionUser.userEmail || userEmail || '').toLowerCase();
      const currName = (currentSessionUser.userName || '').toLowerCase();

      // Check backend agent summary to verify if backend flags user as participant
      try {
        const agentSummaryRes = await apiClient.get('/samwad/threads/agents');
        const summaries = agentSummaryRes?.data?.data;
        if (Array.isArray(summaries)) {
          const matchAg = summaries.find(
            (s: any) =>
              s?.thread_id === canonicalAgentId ||
              s?.agent?.id === canonicalAgentId ||
              s?.agent?.slug === cleanAgentId
          );
          if (matchAg?.is_participant && typeof window !== 'undefined') {
            localStorage.setItem(joinStorageKey, 'true');
          }
        }
      } catch {
        // Non-blocking agent summary check
      }

      let directory: any[] = [];
      try {
        directory = await fetchUsers({});
      } catch {
        directory = [];
      }

      // Update staffList (for add participants) including HR teams
      const normalUsers = Array.isArray(directory)
        ? directory.filter((u: any) => {
          const name = (u.name || u.user_name || '').trim().toLowerCase();
          const email = (u.email || '').trim().toLowerCase();
          const role = (u.role || (Array.isArray(u.roles) ? u.roles[0]?.name : '') || '').toLowerCase();
          if (u.is_bot || u.type === 'bot' || u.type === 'system') return false;
          if (name === 'platform' || name === 'integration bot' || name.includes('bot')) return false;
          if (email.includes('bot@') || email.includes('integration@') || email.includes('system@')) return false;
          if (role.includes('bot') || role.includes('system')) return false;
          return true;
        })
        : [];
      const userDir = normalUsers.map((u: any) => ({
          id: String(u.id || u.ID || ''),
          name: u.name || u.user_name || u.email || u.id,
          email: (u.email || '').toLowerCase(),
          role: u.role || (Array.isArray(u.roles) ? u.roles[0]?.name : undefined) || 'Staff Member',
          branch: u.branch || u.branch_code || '',
          branchCode: u.branch_code || '',
          avatarText: (u.name || u.email || u.id || '').slice(0, 2).toUpperCase(),
          avatarBg: '#DCFCE7',
          principalType: 'user' as const,
        }));
      const userNameMap = new Map(userDir.map((u) => [u.id, u.name]));
      let teamDir: any[] = [];
      try {
        const { requestSamwadTeams } = await import('./useSamwadApi');
        const rawTeams = await requestSamwadTeams();
        teamDir = rawTeams.map((t: any) => {
          const mIds: string[] = Array.isArray(t.member_ids) ? t.member_ids : [];
          const bNames: string[] = Array.isArray(t.member_names) ? t.member_names.filter(Boolean) : [];
          const mNames = bNames.length > 0 ? bNames : mIds.map((mid) => userNameMap.get(mid)).filter((n): n is string => Boolean(n));
          const memberCount = mIds.length > 0 ? mIds.length : mNames.length;
          return {
            id: String(t.id),
            name: t.name || 'Team',
            role: `Team • ${memberCount} member${memberCount === 1 ? '' : 's'}`,
            branch: t.business_code || '',
            branchCode: t.business_code || '',
            avatarText: (t.name || 'TM').slice(0, 2).toUpperCase(),
            avatarBg: '#DCFCE7',
            principalType: 'team' as const,
            memberNames: mNames,
          };
        });
      } catch {
        // Optional HR teams enrichment
      }
      const staffDir = [...teamDir, ...userDir];
      setStaffList(staffDir);

      const dirMap = new Map(staffDir.map((u) => [u.id, u]));
      const dirEmailMap = new Map(staffDir.filter((u) => u.email).map((u) => [u.email, u]));

      let foundSelfInParticipants = false;

      const enriched: GroupMemberItem[] = rawParts.map((p: any) => {
        const uid = String(p.user_id || p.principal_id || p.id || '');
        const pEmail = (p.email || p.user_email || '').toLowerCase();
        const matched = dirMap.get(uid) || (pEmail ? dirEmailMap.get(pEmail) : undefined);
        const name = matched?.name || p.user_name || p.name || uid;
        const matchedEmail = matched?.email || pEmail;

        const isMatch = Boolean(
          (uid && currId && uid.toLowerCase() === currId) ||
          (matchedEmail && currEmail && matchedEmail === currEmail) ||
          (pEmail && currEmail && pEmail === currEmail) ||
          (currEmail && uid.toLowerCase() === currEmail) ||
          (currId && String(p.principal_id || '').toLowerCase() === currId) ||
          (name && currName && name.toLowerCase() === currName && name.toLowerCase() !== 'member')
        );

        if (isMatch) {
          foundSelfInParticipants = true;
        }

        return {
          id: uid,
          name,
          role: matched?.role || p.role || 'Member',
          branch: matched?.branch || p.branch_code || '',
          avatarText: name.slice(0, 2).toUpperCase(),
          avatarBg: '#DCFCE7',
          isAdmin: p.role === 'admin' || Boolean(p.is_admin),
          isSelf: isMatch,
          statusText: matched?.role || p.role || 'Member',
        };
      });

      if (foundSelfInParticipants && typeof window !== 'undefined') {
        localStorage.setItem(joinStorageKey, 'true');
      }

      setMembers(enriched);
      setParticipantsLoaded(true);
    } catch (err) {
      console.warn('[useAgentRoom] Participant fetch error:', err);
      setParticipantsLoaded(true);
    }
  }, [canonicalAgentId, cleanAgentId, currentUserId, userEmail, fetchUsers, joinStorageKey]);

  // Load participants once on mount
  useEffect(() => {
    if (!isTargetingAgent) return;
    fetchParticipants();
  }, [isTargetingAgent, fetchParticipants]);

  const handleAddParticipants = useCallback(async (staffIds: string[]) => {
    for (const staffId of staffIds) {
      try {
        const matchedEntry = staffList.find((s) => s.id === staffId);
        const isTeam = matchedEntry?.principalType === 'team';
        await addParticipant(canonicalAgentId, {
          user_id: staffId,
          role: 'member',
          principal_type: isTeam ? 'team' : 'user',
          principal_id: staffId,
          user_type: 'staff',
        });
      } catch (err: any) {
        console.warn(`[useAgentRoom] Add participant ${staffId} warning:`, err);
      }
    }
    await fetchParticipants();
  }, [canonicalAgentId, fetchParticipants, addParticipant, staffList]);

  const handleRemoveParticipant = useCallback(async (member: GroupMemberItem) => {
    await removeParticipant(canonicalAgentId, member.id);
    setMembers((prev) => prev.filter((m) => m.id !== member.id));
  }, [canonicalAgentId, removeParticipant]);

  // Determine whether current staff user is a participant of this agent thread
  const isCurrentUserParticipant = useMemo(() => {
    if (isJoinedInStorage) return true;
    if (!currentUserId && !currentUser.userId && !userEmail) return true;
    const targetId = (currentUserId || currentUser.userId || '').toLowerCase();
    const targetEmail = (userEmail || currentUser.userEmail || '').toLowerCase();
    return members.some((m) => {
      if (m.isSelf) return true;
      const mId = String(m.id || '').toLowerCase();
      if (targetId && mId === targetId) return true;
      if (targetEmail && mId === targetEmail) return true;
      return false;
    });
  }, [members, currentUserId, currentUser.userId, userEmail, currentUser.userEmail, isJoinedInStorage]);

  // Show join prompt when user is not a participant of agent-stock
  const showJoinModal = useMemo(() => {
    if (!isTargetingAgent) return false;
    if (!participantsLoaded || hasDismissedJoinPrompt) return false;
    if (canonicalAgentId !== 'agent-stock') return false;
    if (isJoinedInStorage) return false;
    return !isCurrentUserParticipant;
  }, [isTargetingAgent, participantsLoaded, hasDismissedJoinPrompt, canonicalAgentId, isJoinedInStorage, isCurrentUserParticipant]);

  const handleJoinAgentStock = useCallback(async () => {
    setHasDismissedJoinPrompt(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(joinStorageKey, 'true');
      sessionStorage.setItem(dismissStorageKey, 'true');
    }
    // Optimistically enroll in local members state
    setMembers((prev) => {
      if (prev.some((m) => m.id === currentUserId || m.isSelf)) return prev;
      return [
        ...prev,
        {
          id: currentUserId || 'usr-self',
          name: currentUser.userName || 'You',
          role: 'Member',
          isSelf: true,
          statusText: 'Member',
          avatarText: (currentUser.userName || 'You').slice(0, 2).toUpperCase(),
          avatarBg: '#DCFCE7',
        },
      ];
    });

    try {
      // 1. Call dedicated first-class agent join endpoint
      try {
        await apiClient.post(`/samwad/threads/agents/${cleanAgentId}/join`, {
          user_id: currentUserId,
          user_name: currentUser.userName,
        });
      } catch (agentJoinErr) {
        console.warn('[useAgentRoom] Agent join endpoint note:', agentJoinErr);
      }

      // 2. Also register via thread participants for full dual-compatibility
      await handleAddParticipants([currentUserId || 'usr-self']);
      showToast('Joined Agent Stock! You will now receive real-time updates and push notifications.', 'success');
    } catch (err: any) {
      console.warn('Backend sync for participant join warning:', err);
    }
  }, [currentUserId, currentUser, cleanAgentId, joinStorageKey, dismissStorageKey, handleAddParticipants, showToast]);

  const handleDismissJoinModal = useCallback(() => {
    setHasDismissedJoinPrompt(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(dismissStorageKey, 'true');
      localStorage.setItem(dismissStorageKey, String(Date.now()));
    }
  }, [dismissStorageKey]);

  // Messages handling
  const conversationId = isTargetingAgent ? canonicalAgentId : null;
  const { messages: liveMessages } = useLiveMessages(conversationId);
  const [cachedMsgs, setCachedMsgs] = useState<any[]>([]);
  const [outboxMessages, setOutboxMessages] = useState<OutboxMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(true);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState<boolean>(false);
  const [hasOlderMessages, setHasOlderMessages] = useState<boolean>(false);
  const [currentOffset, setCurrentOffset] = useState<number>(0);
  const DEFAULT_MSG_LIMIT = 200;

  const computeHasOlderMessages = (pagination: any, pageCount: number, loadedCount: number): boolean => {
    const total = pagination?.total_results ?? pagination?.total ?? pagination?.total_count;
    if (typeof total === 'number' && total > 0) {
      return total > loadedCount;
    }
    if (typeof pagination?.has_next === 'boolean') {
      return pagination.has_next;
    }
    return pageCount >= DEFAULT_MSG_LIMIT;
  };

  // 1b. Subscribe directly to Samwad IDB deletes/clears/updates so agent room DOM updates live without refresh
  useEffect(() => {
    if (!isTargetingAgent || !conversationId) return;
    const cleanConvId = conversationId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    return subscribeToSamwadDB((event) => {
      if (event.type === 'MESSAGE_DELETED' && event.entityId) {
        const deletedId = String(event.entityId);
        setCachedMsgs((prev) => prev.filter((m) => String(m.id) !== deletedId));
      } else if (event.type === 'MESSAGES_CLEARED') {
        const clearedClean = String(event.entityId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
        if (!clearedClean || clearedClean === cleanConvId) {
          setCachedMsgs([]);
        }
      } else if (event.type === 'MESSAGE_UPDATED' && event.data) {
        const updatedClean = String(event.entityId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
        if (Array.isArray(event.data) && (!updatedClean || updatedClean === cleanConvId)) {
          getCachedMessages(conversationId).then((data) => {
            if (data) setCachedMsgs(data);
          }).catch(() => { });
          return;
        }
        const items = Array.isArray(event.data) ? event.data : [event.data];
        const byId = new Map(items.filter((u: any) => u?.id).map((u: any) => [String(u.id), u]));
        if (byId.size > 0) {
          setCachedMsgs((prev) =>
            prev.map((m) => {
              const upd = byId.get(String(m.id));
              return upd ? { ...m, ...upd, metadata: { ...(m.metadata || {}), ...(upd.metadata || {}) } } : m;
            })
          );
        }
      }
    });
  }, [isTargetingAgent, conversationId]);

  // 1. Initial fetch: Load local IndexedDB cache immediately, then fetch fresh canonical server messages
  useEffect(() => {
    if (!isTargetingAgent || !conversationId) {
      setLoadingMessages(false);
      return;
    }
    let isCancelled = false;
    setCurrentOffset(0);
    setHasOlderMessages(false);

    // A. Instant display from local IndexedDB cache
    getCachedMessages(conversationId).then((data) => {
      if (!isCancelled && data && data.length > 0) {
        setCachedMsgs(data);
        setLoadingMessages(false);
      }
    });

    // B. Fetch fresh canonical messages from server to restore historical & background vouchers
    const fetchMessages = async () => {
      try {
        const target = resolveChannelTarget(conversationId);
        const client = target.client || apiClient;
        const res = await client.get(target.fetchEndpoint, { params: { limit: DEFAULT_MSG_LIMIT, offset: 0, order: 'desc' } });
        if (isCancelled) return;

        const rawMsgs = res?.data?.data;
        const pagination = res?.data?.pagination;

        if (Array.isArray(rawMsgs) && rawMsgs.length > 0) {
          const mapped: any[] = rawMsgs.map((m: any) => mapServerMessageToAgentChatMessage(m, conversationId));
          setCurrentOffset(mapped.length);
          setHasOlderMessages(computeHasOlderMessages(pagination, rawMsgs.length, mapped.length));
          setCachedMsgs(mapped);
          preloadAgentMessageMedia(mapped);
          await saveCachedMessages(conversationId, mapped, true, false);
        } else if (Array.isArray(rawMsgs) && rawMsgs.length === 0) {
          // If server reports empty messages, purge cached messages for this agent conversation
          setCachedMsgs([]);
          setHasOlderMessages(false);
          await deleteCachedMessagesForThread(conversationId);
        }
      } catch (err) {
        console.warn('[useAgentRoom] Server messages fetch error:', err);
      } finally {
        if (!isCancelled) {
          setLoadingMessages(false);
        }
      }
    };

    fetchMessages();

    // Re-fetch on window focus & visibility change (sub-1 fix: auto-refresh on tab regain)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchMessages();
      }
    };
    const handleWindowFocus = () => { fetchMessages(); };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      isCancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [conversationId]);

  // Load older messages (paginate backwards via offset)
  const loadOlderMessages = useCallback(async () => {
    if (!conversationId || loadingOlderMessages || !hasOlderMessages) return;
    setLoadingOlderMessages(true);
    try {
      const target = resolveChannelTarget(conversationId);
      const client = target.client || apiClient;
      const res = await client.get(target.fetchEndpoint, { params: { limit: DEFAULT_MSG_LIMIT, offset: currentOffset, order: 'desc' } });
      const rawMsgs = res?.data?.data;
      const pagination = res?.data?.pagination;

      if (Array.isArray(rawMsgs) && rawMsgs.length > 0) {
        const mapped: any[] = rawMsgs.map((m: any) => mapServerMessageToAgentChatMessage(m, conversationId));
        const newOffset = currentOffset + rawMsgs.length;
        setCurrentOffset(newOffset);
        setHasOlderMessages(computeHasOlderMessages(pagination, rawMsgs.length, newOffset));
        setCachedMsgs((prev) => {
          const existingIds = new Set(prev.map((m) => String(m.id)));
          const olderUnique = mapped.filter((m) => !existingIds.has(String(m.id)));
          return [...prev, ...olderUnique];
        });
        preloadAgentMessageMedia(mapped);
        await saveCachedMessages(conversationId, mapped, false, false);
      } else {
        setHasOlderMessages(false);
      }
    } catch (err) {
      console.warn('[useAgentRoom] loadOlderMessages error:', err);
    } finally {
      setLoadingOlderMessages(false);
    }
  }, [conversationId, currentOffset, hasOlderMessages, loadingOlderMessages]);

  // Expose refetchMessages for toolbar Refresh button (sub-2 fix)
  const refetchMessages = useCallback(async () => {
    if (!conversationId) return;
    try {
      const target = resolveChannelTarget(conversationId);
      const client = target.client || apiClient;
      const res = await client.get(target.fetchEndpoint, { params: { limit: DEFAULT_MSG_LIMIT, offset: 0, order: 'desc' } });
      const rawMsgs = res?.data?.data;
      const pagination = res?.data?.pagination;
      if (Array.isArray(rawMsgs) && rawMsgs.length > 0) {
        const mapped: any[] = rawMsgs.map((m: any) => mapServerMessageToAgentChatMessage(m, conversationId));
        setCurrentOffset(mapped.length);
        setHasOlderMessages(computeHasOlderMessages(pagination, rawMsgs.length, mapped.length));
        setCachedMsgs(mapped);
        preloadAgentMessageMedia(mapped);
        await saveCachedMessages(conversationId, mapped, true, false);
      } else if (Array.isArray(rawMsgs) && rawMsgs.length === 0) {
        setCachedMsgs([]);
        setCurrentOffset(0);
        setHasOlderMessages(false);
        await deleteCachedMessagesForThread(conversationId);
      }
      // Signal to Playwright test that refresh was triggered
      (window as any).__messagesRefreshed = true;
    } catch (err) {
      console.warn('[useAgentRoom] refetchMessages error:', err);
      (window as any).__messagesRefreshed = true;
    }
  }, [conversationId]);

  // Merge cached/server messages with live IDB stream, deduplicating by ID and temporary content
  const mergedMessages = useMemo(() => {
    const map = new Map<string, any>();
    for (const m of cachedMsgs) {
      if (m?.id) map.set(String(m.id), m);
    }
    for (const m of liveMessages) {
      if (m?.id) map.set(String(m.id), m);
    }
    const isBrowserOnline = typeof navigator === 'undefined' || navigator.onLine;
    for (const ob of outboxMessages) {
      if (!ob?.tempId) continue;
      const key = String(ob.tempId);
      const showFailed =
        ob.status === 'failed' ||
        (Boolean(ob.lastError) && isBrowserOnline && ob.status !== 'sending');
      const nextStatus: 'pending' | 'failed' = showFailed ? 'failed' : 'pending';
      const errMsg = ob.lastError;
      const existing = map.get(key);
      if (existing) {
        const existingMeta =
          typeof existing.metadata === 'object' && existing.metadata ? existing.metadata : {};
        map.set(key, {
          ...existing,
          status: nextStatus,
          error: errMsg,
          metadata: { ...existingMeta, status: nextStatus, error: errMsg },
        });
      } else {
        const mp = (ob.messageProps || {}) as Record<string, any>;
        const mpMeta = typeof mp.metadata === 'object' && mp.metadata ? mp.metadata : {};
        map.set(key, {
          ...mp,
          id: key,
          conversation_id: conversationId,
          created_at:
            mp.created_at || mp.timestamp || new Date(ob.createdAt || Date.now()).toISOString(),
          status: nextStatus,
          error: errMsg,
          metadata: { ...mpMeta, status: nextStatus, error: errMsg },
        });
      }
    }
    const list = Array.from(map.values());
    // Deduplicate any temp- messages if a confirmed message with same client_msg_id, voucher, or recent content exists
    const cleanList = list.filter((item) => {
      if (String(item.id).startsWith('temp-')) {
        const itemContent = (item.content || '').trim();
        const itemVoucher = item.voucher_number || item.metadata?.voucher_number;
        const itemTs = new Date(item.created_at || item.timestamp || 0).getTime();
        const hasConfirmed = list.some((other) => {
          if (String(other.id).startsWith('temp-')) return false;
          if (other.client_msg_id && String(other.client_msg_id) === String(item.id)) return true;
          if (itemVoucher && (other.voucher_number === itemVoucher || other.metadata?.voucher_number === itemVoucher)) return true;
          const otherTs = new Date(other.created_at || other.timestamp || 0).getTime();
          return (
            Boolean(itemContent) &&
            (other.content || '').trim() === itemContent &&
            (!itemTs || !otherTs || otherTs >= itemTs - 5000)
          );
        });
        return !hasConfirmed;
      }
      return true;
    }).map((item) =>
      String(item.id).startsWith('temp-') && item.status === 'sending'
        ? { ...item, status: 'pending' }
        : item
    );

    return cleanList.sort((a, b) => {
      const tA = new Date(a.created_at || a.timestamp || 0).getTime();
      const tB = new Date(b.created_at || b.timestamp || 0).getTime();
      return tA - tB;
    });
  }, [cachedMsgs, liveMessages, outboxMessages, conversationId]);

  const handlePostMessage = useCallback(
    async (content: string, metadata?: any) => {
      if (!isTargetingAgent || !conversationId) return;
      const now = Date.now();
      // FIXED: Standardize temporary ID to temp- prefix so useLiveMessages purges it upon confirmation
      const tempId = generateTempMessageId(now);

      // Extract photo attachment URLs for top-level media_url and photos array
      const rawPhotos = metadata?.photos;
      let photoList: string[] = [];
      if (Array.isArray(rawPhotos)) {
        photoList = rawPhotos.filter(Boolean);
      } else if (typeof rawPhotos === 'string' && rawPhotos.trim()) {
        try {
          const parsed = JSON.parse(rawPhotos);
          if (Array.isArray(parsed)) photoList = parsed.filter(Boolean);
          else photoList = [rawPhotos.trim()];
        } catch {
          photoList = [rawPhotos.trim()];
        }
      }
      const primaryPhoto = photoList.length > 0 ? photoList[0] : (metadata?.media_url || undefined);

      const msgItem = {
        id: tempId,
        conversation_id: conversationId,
        sender_id: currentUser.userId || 'usr-self',
        sender_name: currentUser.userName || 'You',
        content,
        media_url: primaryPhoto,
        media_type: primaryPhoto ? 'image/jpeg' : undefined,
        type: primaryPhoto ? 'media' : 'text',
        created_at: new Date(now).toISOString(),
        status: 'sending' as const,
        metadata,
        photos: photoList,
      };

      // Optimistic cache insert
      await insertCachedMessage(msgItem);

      const target = resolveChannelTarget(conversationId);
      const postPayload = {
        content,
        text: content,
        media_url: primaryPhoto,
        media_type: primaryPhoto ? 'image/jpeg' : undefined,
        type: primaryPhoto ? 'media' : 'text',
        metadata: typeof metadata === 'object' ? JSON.stringify(metadata) : metadata,
        client_msg_id: tempId,
        created_at: msgItem.created_at,
      };

      const baseOutboxRecord: OutboxMessage = {
        tempId,
        conversationId,
        endpoint: target.postEndpoint,
        payload: postPayload,
        messageProps: {
          ...msgItem,
          senderId: msgItem.sender_id,
          senderName: msgItem.sender_name,
          mediaUrl: primaryPhoto,
          mediaType: msgItem.media_type,
          timestamp: new Date(now).toISOString(),
          isSelf: true,
          status: 'pending',
        },
        createdAt: now,
        clientMsgId: tempId,
      };

      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      if (isOffline) {
        await queueOutboxMessage({ ...baseOutboxRecord, status: 'pending' }, false);
        return;
      }

      const inFlightRecord: OutboxMessage = {
        ...baseOutboxRecord,
        status: 'sending',
        lastAttemptAt: now,
      };
      await queueOutboxMessage(inFlightRecord, false);

      try {
        const client = target.client || apiClient;
        const res = await client.post(target.postEndpoint, postPayload);
        await removeOutboxMessage(tempId, true);

        const serverMsg = res?.data?.data;
        if (serverMsg && serverMsg.id) {
          // Reconcile optimistic temp message with canonical server message
          // FIXED: Pass notify = true so live listeners immediately purge the temp message
          await deleteCachedMessage(tempId, true);
          await insertCachedMessage(
            mapServerMessageToAgentChatMessage(
              {
                ...metadata,
                ...serverMsg,
                id: serverMsg.id,
                conversation_id: conversationId,
                content: serverMsg.text || serverMsg.content || content,
                media_url: (typeof serverMsg.media_url === 'object' ? serverMsg.media_url?.String : serverMsg.media_url) || primaryPhoto,
                metadata: serverMsg.metadata || metadata,
                photos: photoList,
              },
              conversationId
            )
          );
        }
      } catch (err: any) {
        console.warn('[useAgentRoom] Send failed, recording outbox failure:', err);
        await recordOutboxSendFailure(inFlightRecord, err);
      }
    },
    [isTargetingAgent, conversationId, currentUser]
  );

  useEffect(() => {
    if (!conversationId) {
      setOutboxMessages([]);
      return;
    }
    const refreshOutbox = () => {
      getPendingOutboxMessages(conversationId)
        .then((list) => setOutboxMessages(list || []))
        .catch(() => { });
    };
    refreshOutbox();
    return subscribeToSamwadDB((event) => {
      if (event.type === 'OUTBOX_DELIVERED') {
        const deliveredTempId = event.data?.tempId;
        if (deliveredTempId) {
          setCachedMsgs((prev) => prev.filter((m) => String(m.id) !== String(deliveredTempId)));
          deleteCachedMessage(deliveredTempId, true).catch(() => { });
        }
        refreshOutbox();
      } else if (event.type === 'OUTBOX_CHANGED' || event.type === 'CLEAR') {
        refreshOutbox();
      }
    });
  }, [conversationId]);

  const postMessageByEndpoint = useCallback(
    async (endpoint: string, payload: any) => {
      const target = conversationId ? resolveChannelTarget(conversationId) : null;
      const client = target?.client || apiClient;
      const res = await client.post(endpoint, payload);
      return res?.data?.data;
    },
    [conversationId]
  );

  const handleRetryMessage = useCallback(
    async (msgId: string) => {
      if (!conversationId || !msgId) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showToast('You are offline. Message will send when connected.', 'warning');
        return;
      }
      await retryFailedOutboxMessages(conversationId, msgId);
      const res = await flushOutbox(postMessageByEndpoint, { forceAll: true, conversationId });
      if (res.sent > 0) {
        showToast('Message sent', 'success');
      } else if (res.failed > 0) {
        showToast('Failed to send message. Please try again.', 'warning');
      }
    },
    [conversationId, postMessageByEndpoint, showToast]
  );

  const [mobileDetailHeaderActive, setMobileDetailHeaderActive] = useState(false);

  useEffect(() => {
    setMobileDetailHeaderActive(false);
    const handleDetailHeader = (e: Event) => {
      const active = Boolean((e as CustomEvent)?.detail?.active);
      setMobileDetailHeaderActive(active);
    };
    window.addEventListener('samwad_agent_mobile_detail_header', handleDetailHeader);
    return () => {
      window.removeEventListener('samwad_agent_mobile_detail_header', handleDetailHeader);
      setMobileDetailHeaderActive(false);
    };
  }, [agent?.id]);

  return {
    mobileDetailHeaderActive,
    agent,
    activeTabId,
    setActiveTabId,
    activeLocationId,
    setActiveLocationId,
    activeDrawer,
    openDrawer,
    closeDrawer,
    context,
    messages: mergedMessages,
    handlePostMessage,
    onRetryMessage: handleRetryMessage,
    isLoading: loadingMessages,
    loadingMessages,
    // sub-2: expose refetchMessages for toolbar refresh button
    refetchMessages,
    // Pagination: load older messages
    loadOlderMessages,
    hasOlderMessages,
    loadingOlderMessages,
    // sub-4: participant management
    members,
    staffList,
    isGroupInfoOpen,
    setIsGroupInfoOpen,
    handleAddParticipants,
    handleRemoveParticipant,
    isCurrentUserParticipant,
    showJoinModal,
    handleJoinAgentStock,
    handleDismissJoinModal,
  };
}
