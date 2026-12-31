import { NavigateFunction } from 'react-router-dom';
import { getCurrentUser } from '@geeksman/core-ui';
import { StaffMember } from '@geeksman/comments';
import { ChannelItem } from './Home.mobile';

export interface CreateGroupParams {
  groupData: { name: string; description: string; memberIds: string[]; icon?: string; color?: string };
  createThread: (payload: any) => Promise<any>;
  loadRealData: (silent?: boolean) => Promise<void>;
  navigate: NavigateFunction;
  isDesktop: boolean;
  showToast: (msg: string, type: string) => void;
}

export async function createGroupChat({
  groupData,
  createThread,
  loadRealData,
  navigate,
  isDesktop,
  showToast,
}: CreateGroupParams) {
  try {
    const thread = await createThread({
      name: groupData.name,
      title: groupData.name,
      description: groupData.description,
      type: 'group',
      channel: 'internal',
      query: groupData.icon || '👥',
      subquery: groupData.color || '#DCFCE7',
      participants: groupData.memberIds.map((mId) => ({
        user_id: mId,
        role: 'member',
        principal_type: 'user',
        principal_id: mId,
      })),
    });
    await loadRealData();
    const threadId = thread?.id || thread?.ID;
    if (threadId) {
      if (isDesktop) {
        navigate(`/?channel=${encodeURIComponent(threadId)}`);
      } else {
        navigate(`/chat/${threadId}`);
      }
    }
  } catch (err: any) {
    console.error('Failed to create real group room', err);
    showToast(err.response?.data?.error?.message || 'Failed to create group', 'error');
  }
}

export interface StartDirectChatParams {
  staff: StaffMember;
  channels: ChannelItem[];
  createThread: (payload: any) => Promise<any>;
  loadRealData: (silent?: boolean) => Promise<void>;
  navigate: NavigateFunction;
  isDesktop: boolean;
  showToast: (msg: string, type: string) => void;
}

export async function startDirectChat({
  staff,
  channels,
  createThread,
  loadRealData,
  navigate,
  isDesktop,
  showToast,
}: StartDirectChatParams) {
  try {
    const targetName = (staff.name || '').trim().toLowerCase();
    const targetId = staff.id;

    const existing = channels.find((c: any) => {
      const isDirect = c.type === 'direct' || c.ticketType === 'direct' || c.type === 'dm' || c.ticketType === 'dm';
      if (!isDirect) return false;

      const cTitle = (c.title || '').trim().toLowerCase();
      if (targetName && (cTitle === targetName || cTitle.startsWith(`${targetName} &`) || cTitle.endsWith(`& ${targetName}`))) return true;

      const staffId = typeof c.staff_user_id === 'object' ? c.staff_user_id?.String : (c.staff_user_id || c.assignedStaffId);
      if (targetId && (staffId === targetId || c.id === targetId)) return true;

      if (Array.isArray(c.participants)) {
        const hasP = c.participants.some((p: any) => {
          if (targetId && (p.user_id === targetId || p.principal_id === targetId)) return true;
          const pName = (p.user_name || p.name || '').trim().toLowerCase();
          return targetName && pName === targetName;
        });
        if (hasP) return true;
      }

      const callerId = typeof c.caller_id === 'object' ? c.caller_id?.String : (c.caller_id || c.callerId);
      if (targetId && callerId === targetId) return true;

      const callerName = typeof c.caller_name === 'object' ? c.caller_name?.String : (c.caller_name || c.callerName);
      if (targetName && callerName && callerName.trim().toLowerCase() === targetName) return true;

      return false;
    });

    if (existing) {
      if (isDesktop) {
        navigate(`/?channel=${encodeURIComponent(existing.id)}`);
      } else {
        navigate(`/chat/${existing.id}`);
      }
      return;
    }

    const currentSessionUser = getCurrentUser();
    const currentUserName = currentSessionUser.userName || 'Staff User';
    const currentUserId = currentSessionUser.userId || '';
    const currentUserEmail = currentSessionUser.userEmail || '';

    const room = await createThread({
      name: staff.name,
      title: staff.name,
      type: 'direct',
      channel: 'internal',
      staff_user_id: staff.id,
      caller_name: currentUserName,
      caller_id: currentUserId,
      caller_email: currentUserEmail,
      participants: [
        {
          user_id: staff.id,
          role: 'member',
          principal_type: 'user',
          principal_id: staff.id,
        },
      ],
    });
    const roomId = room?.id || room?.ID;
    if (roomId) {
      await loadRealData(true);
      if (isDesktop) {
        navigate(`/?channel=${encodeURIComponent(roomId)}`);
      } else {
        navigate(`/chat/${roomId}`);
      }
    }
  } catch (err: any) {
    console.error('Failed to start direct conversation', err);
    showToast(err.response?.data?.error?.message || 'Failed to start direct conversation', 'error');
  }
}
