import { useMemo } from 'react';
import { ChannelItem } from './Home.mobile';
import { SamwadAgent } from '../agents/types';
import { DynamicFilterTab, channelMatchesFilter } from '../utils/filterTabs';

export interface UseHomeFilteredChannelsProps {
  channels: ChannelItem[];
  agents: SamwadAgent[];
  searchQuery: string;
  activeFilter: string;
  filterTabs: DynamicFilterTab[];
  agentBadges: Record<string, { unreadCount?: number; openCount?: number; badgeLabel?: string }>;
}

export function useHomeFilteredChannels({
  channels,
  agents,
  searchQuery,
  activeFilter,
  filterTabs,
  agentBadges,
}: UseHomeFilteredChannelsProps): ChannelItem[] {
  return useMemo(() => {
    const agentThreadMap = new Map<string, ChannelItem>();
    channels.forEach((ch) => {
      if (ch.id.startsWith('agent-') || agents.some((ag) => ag.id === ch.id)) {
        agentThreadMap.set(ch.id, ch);
      }
    });

    const agentChannels: ChannelItem[] = agents.map((ag) => {
      const badgeData = agentBadges[ag.id] || ag.badgeMetrics;
      const matchingThread = agentThreadMap.get(ag.id);
      return {
        id: ag.id,
        type: 'agent',
        iconType: 'agent',
        title: ag.name,
        subtitle: matchingThread?.subtitle || (matchingThread as any)?.lastMessage || ag.subtitle || 'Verified Operations Assistant',
        timestamp: matchingThread?.timestamp || 'AI',
        avatarText: ag.slug === 'support' ? 'SPT' : ag.slug === 'stock' ? 'STK' : ag.slug === 'system' ? 'SYS' : ag.name.replace(/^Agent\s*/i, '').slice(0, 3).toUpperCase() || 'AI',
        avatarIcon: ag.avatarIcon,
        avatarBg: ag.avatarBg || (ag.slug === 'system' ? '#0F172A' : 'rgba(0, 122, 255, 0.12)'),
        isVerified: ag.isVerified,
        isPinned: ag.isPinned,
        isAgent: true,
        unreadCount: (matchingThread?.unreadCount || 0) + (badgeData?.unreadCount || 0),
        openCount: badgeData?.openCount || 0,
        badgeLabel: badgeData?.badgeLabel,
        lastActivityTime: matchingThread?.lastActivityTime || (Date.now() + 1000000000),
      };
    });

    const matchingAgents = agentChannels.filter((ag) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ag.title.toLowerCase().includes(q) ||
          ag.subtitle.toLowerCase().includes(q) ||
          q.includes('stock') ||
          q.includes('support') ||
          q.includes('ticket') ||
          q.includes('helpdesk') ||
          q.includes('agent') ||
          q.includes('ai') ||
          q.includes('system') ||
          q.includes('settings') ||
          q.includes('branch') ||
          q.includes('font')
        );
      }
      if (activeFilter === 'unread') return (ag.unreadCount || 0) > 0;
      return activeFilter === 'all' || activeFilter === 'agents';
    });

    const filtered = channels.filter((ch) => {
      if (ch.id.startsWith('agent-') || agents.some((ag) => ag.id === ch.id)) {
        return false;
      }

      const chType = (ch.type || '').toLowerCase();
      const chTicketType = (ch.ticketType || '').toLowerCase();
      const chEntityType = ((ch as any).entityType || (ch as any).entity_type || '').toLowerCase();
      if (chType === 'ticket' || chType === 'support' || chTicketType === 'ticket' || chType === 'task' || chTicketType === 'task' || chEntityType === 'task') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match = ch.title.toLowerCase().includes(q) ||
          ch.subtitle.toLowerCase().includes(q) ||
          (ch.callerName && ch.callerName.toLowerCase().includes(q)) ||
          (ch.callerPhone && ch.callerPhone.toLowerCase().includes(q)) ||
          (ch.callerDepartment && ch.callerDepartment.toLowerCase().includes(q)) ||
          (ch.callerDesignation && ch.callerDesignation.toLowerCase().includes(q)) ||
          (ch.businessCode && ch.businessCode.toLowerCase().includes(q)) ||
          (ch.id && ch.id.toLowerCase().includes(q));
        if (!match) return false;
      }
      return channelMatchesFilter(ch, activeFilter, filterTabs);
    });

    const sorted = [...filtered].sort((a, b) => {
      const ta = a.lastActivityTime || 0;
      const tb = b.lastActivityTime || 0;
      return tb - ta;
    });

    return [...matchingAgents, ...sorted];
  }, [channels, agents, searchQuery, activeFilter, filterTabs, agentBadges]);
}
