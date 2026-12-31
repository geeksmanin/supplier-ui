import React from 'react';

export interface ChannelItem {
  id: string;
  type: 'order' | 'group' | 'direct' | 'enquiry' | 'purchase_order' | 'support' | 'agent';
  iconType?: 'order' | 'group' | 'direct' | 'enquiry' | 'purchase_order' | 'support' | 'agent';
  ticketType?: string;
  referenceType?: string;
  queryTypeId?: string;
  title: string;
  subtitle: string;
  timestamp: string;
  lastActivityTime?: number;
  unreadCount?: number;
  openCount?: number;
  badgeLabel?: string;
  avatarText: string;
  avatarIcon?: React.ReactNode;
  avatarBg: string;
  status?: string;
  isRead?: boolean;
  isVerified?: boolean;
  isPinned?: boolean;
  isAgent?: boolean;
  businessCode?: string;
  assignedStaffId?: string;
  assignedTeamId?: string;
  callerName?: string;
  callerPhone?: string;
  callerEmail?: string;
  callerDesignation?: string;
  callerDepartment?: string;
}
