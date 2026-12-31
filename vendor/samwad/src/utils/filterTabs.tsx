import React from 'react';
import {
  Orders3DIcon,
  RFQ3DIcon,
  PurchaseOrder3DIcon,
  Chat3DIcon,
  Group3DIcon,
  Contacts3DIcon,
  resolveMediaUrl
} from '@geeksman/core-ui';
import { isImageAvatarUrl } from '@geeksman/comments';
import { ChannelItem } from '../pages/Home.mobile';

export interface DynamicFilterTab {
  id: string;
  slug: string;
  name: string;
  color?: string;
  reference_types?: string[];
  query_type_ids?: string[];
  sort_order?: number;
}

export const CANONICAL_FILTER_TABS: DynamicFilterTab[] = [
  { id: 'all', slug: 'all', name: 'All' },
  { id: 'unread', slug: 'unread', name: 'Unread' },
  { id: 'groups', slug: 'groups', name: 'Groups' },
  { id: 'direct', slug: 'direct', name: 'Direct' },
  { id: 'agents', slug: 'agents', name: 'Agents' },
];

/**
 * Returns the canonical Samwad chat filter tabs (All, Unread, Groups, Direct, Agents),
 * excluding unrelated ticketing/ERP tabs (Orders, Enquiries, Purchase, Support).
 */
export function formatTicketFilterTabs(_data?: any[]): DynamicFilterTab[] {
  return CANONICAL_FILTER_TABS;
}

export const fetchTicketFilterTabs = formatTicketFilterTabs;

/**
 * Returns the corresponding 3D SVG icon element for a filter pill or ticket type.
 */
export function getTab3DIcon(tab: DynamicFilterTab, size = 15): React.ReactNode {
  const s = (tab.slug || '').toLowerCase();
  const n = (tab.name || '').toLowerCase();
  const refTypes = (tab.reference_types || []).join(' ').toLowerCase();

  // 1. Purchase Orders / PO MUST be checked FIRST because "purchase order" contains "order"!
  if (
    s.includes('purchas') ||
    n.includes('purchas') ||
    s.includes('po') ||
    refTypes.includes('purchase_order') ||
    refTypes.includes('po') ||
    refTypes.includes('purchase')
  ) {
    return <PurchaseOrder3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  // 2. Sales Orders / Cart
  if (
    s.includes('order') ||
    n.includes('order') ||
    s.includes('cart') ||
    refTypes.includes('sales_order') ||
    refTypes.includes('order_chat')
  ) {
    return <Orders3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  // 3. Enquiry / RFQ / Quotation
  if (
    s.includes('enquir') ||
    n.includes('enquir') ||
    s.includes('rfq') ||
    n.includes('rfq') ||
    refTypes.includes('enquiry') ||
    refTypes.includes('quotation')
  ) {
    return <RFQ3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  // 4. Group / Team
  if (s.includes('group') || n.includes('group') || s.includes('team')) {
    return <Group3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  // 5. Direct / Contacts
  if (s.includes('direct') || n.includes('direct') || s.includes('contact') || n.includes('contact')) {
    return <Contacts3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  // 6. Support Chat
  if (s.includes('support') || n.includes('support') || s.includes('chat') || refTypes.includes('support_chat')) {
    return <Chat3DIcon size={size} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px', flexShrink: 0 }} />;
  }

  return null;
}

/**
 * Matches a channel item against the selected filter tab according to ticket settings rules.
 */
export function channelMatchesFilter(ch: ChannelItem, activeFilterSlug: string, tabs: DynamicFilterTab[]): boolean {
  if (activeFilterSlug === 'all') return true;
  if (activeFilterSlug === 'unread') return (ch.unreadCount || 0) > 0;
  if (activeFilterSlug === 'groups') return ch.type === 'group';
  if (activeFilterSlug === 'direct') return ch.type === 'direct';
  if (activeFilterSlug === 'agents') return Boolean(ch.isAgent || ch.type === 'agent');

  const tab = tabs.find((t) => t.slug === activeFilterSlug || t.id === activeFilterSlug);
  if (!tab) {
    if (activeFilterSlug === 'purchase' || activeFilterSlug === 'purchase_orders' || activeFilterSlug === 'po') {
      return ch.type === 'purchase_order';
    }
    if (activeFilterSlug === 'orders') return ch.type === 'order';
    if (activeFilterSlug === 'enquiries') return ch.type === 'enquiry';
    return true;
  }

  const refTypes = (tab.reference_types || []).map((r) => r.toLowerCase());
  const queryTypes = tab.query_type_ids || [];

  if (queryTypes.length > 0 && ch.queryTypeId) {
    if (queryTypes.includes(ch.queryTypeId)) return true;
  }

  if (refTypes.length > 0) {
    const chTT = (ch.ticketType || '').toLowerCase();
    const chRT = (ch.referenceType || '').toLowerCase();
    const chType = (ch.type || '').toLowerCase();

    if (chType === 'purchase_order' && (refTypes.includes('purchase_order') || refTypes.includes('po') || refTypes.includes('purchase'))) return true;
    if (chType === 'order' && (refTypes.includes('order_chat') || refTypes.includes('sales_order') || refTypes.includes('order'))) return true;
    if (chType === 'enquiry' && (refTypes.includes('enquiry') || refTypes.includes('sales_enquiry') || refTypes.includes('quotation') || refTypes.includes('rfq'))) return true;
    if (chType === 'support' && (refTypes.includes('support_chat') || refTypes.includes('support_ticket') || refTypes.includes('support'))) return true;

    if (chTT && refTypes.includes(chTT)) return true;
    if (chRT && refTypes.includes(chRT)) return true;
    if (chType && refTypes.includes(chType)) return true;

    return false;
  }

  // Fallback slug match - check purchase FIRST before order
  const slugLower = tab.slug.toLowerCase();
  const nameLower = tab.name.toLowerCase();
  if ((slugLower.includes('purchas') || nameLower.includes('purchas') || slugLower.includes('po')) && ch.type === 'purchase_order') return true;
  if ((slugLower.includes('order') || nameLower.includes('order')) && ch.type === 'order') return true;
  if ((slugLower.includes('enquir') || nameLower.includes('enquir')) && ch.type === 'enquiry') return true;
  if ((slugLower.includes('support') || nameLower.includes('support')) && (ch.type === 'support' || ch.ticketType === 'support_chat')) return true;

  return false;
}

/**
 * Renders the 3D SVG icon for a channel list avatar:
 * - Direct conversation -> Contacts3DIcon
 * - Group conversation -> Group3DIcon
 * - Order conversation -> Orders3DIcon
 * - Purchase order -> PurchaseOrder3DIcon
 * - Enquiry -> RFQ3DIcon
 * - Support chat -> Chat3DIcon
 */
export function renderChannel3DAvatar(channel: ChannelItem, size = 30): React.ReactNode {
  if (channel.avatarIcon) {
    return channel.avatarIcon;
  }
  if (channel.type === 'direct' || channel.iconType === 'direct') {
    return <Contacts3DIcon size={size} />;
  }
  if (channel.type === 'group' || channel.iconType === 'group') {
    if (isImageAvatarUrl(channel.avatarText)) {
      return (
        <img
          src={resolveMediaUrl(channel.avatarText)}
          alt={channel.title || 'Group'}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
        />
      );
    }
    if (channel.avatarText && channel.avatarText !== '👥') {
      const iconStr = String(channel.avatarText).trim();
      const isImage =
        iconStr.startsWith('http://') ||
        iconStr.startsWith('https://') ||
        iconStr.startsWith('/') ||
        iconStr.startsWith('data:image/');
      if (isImage) {
        return (
          <img
            src={iconStr}
            alt={channel.title || 'Group'}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
          />
        );
      }
      return (
        <span style={{ fontSize: `${Math.round(size * 0.75)}px`, lineHeight: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {channel.avatarText}
        </span>
      );
    }
    return <Group3DIcon size={size} />;
  }
  if (channel.type === 'order' || channel.iconType === 'order') {
    return <Orders3DIcon size={size} />;
  }
  if (channel.type === 'purchase_order' || channel.iconType === 'purchase_order') {
    return <PurchaseOrder3DIcon size={size} />;
  }
  if (channel.type === 'enquiry' || channel.iconType === 'enquiry') {
    return <RFQ3DIcon size={Math.round(size * 0.9)} />;
  }
  if (channel.type === 'support' || channel.iconType === 'support') {
    return <Chat3DIcon size={Math.round(size * 0.9)} />;
  }
  return (
    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#334155' }}>
      {channel.avatarText || 'SC'}
    </span>
  );
}
