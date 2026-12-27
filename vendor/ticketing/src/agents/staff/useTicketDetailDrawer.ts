import React, { useState } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { TicketDetailDrawerProps } from './TicketDetailDrawer.types';
import { SLA_THEMES } from './TicketDetailDrawer.styles';

export interface SlaBadgeInfo {
  label: string;
  bg: string;
  color: string;
  statusKind: 'met' | 'breached' | 'warning';
}

export function useTicketDetailDrawer({
  isOpen,
  onClose,
  ticket,
  callerInfo,
  businessInfo,
  subscriptionInfo,
  onStatusChange,
  onPriorityChange,
  onLevelChange,
  onPostInternalNote,
}: TicketDetailDrawerProps) {
  const [internalNoteText, setInternalNoteText] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [activeLevel, setActiveLevel] = useState<string>('L1');

  useShortcutScope('modal:ticket-detail-drawer', isOpen);
  useShortcutAction('modal.ticket_detail_drawer.close', onClose, {
    scope: 'modal:ticket-detail-drawer',
    defaultShortcut: 'escape',
    label: 'Close Ticket Drawer',
    allowInInput: true,
    enabled: isOpen,
  });

  const currentStatus = (ticket?.status || 'open').toLowerCase();
  const currentPriority = (ticket?.priority || 'medium').toLowerCase();
  const currentVisitRequired = Boolean(ticket?.visit_required);

  const handleStatusClick = async (status: string) => {
    if (onStatusChange && status !== currentStatus) {
      await onStatusChange(status);
    }
  };

  const handlePriorityClick = async (priority: string) => {
    if (onPriorityChange && priority !== currentPriority) {
      await onPriorityChange(priority);
    }
  };

  const handleLevelClick = async (level: string) => {
    setActiveLevel(level);
    if (onLevelChange) {
      await onLevelChange(level);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = internalNoteText.trim();
    if (!trimmed || isSubmittingNote) return;

    try {
      setIsSubmittingNote(true);
      if (onPostInternalNote) {
        await onPostInternalNote(trimmed);
      }
      setInternalNoteText('');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const createdDateStr = ticket?.created_at
    ? new Date(ticket.created_at).toLocaleString([], {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Recently';

  const getSlaBadge = (): SlaBadgeInfo => {
    const createdMs = ticket?.created_at ? new Date(ticket.created_at).getTime() : Date.now();
    const elapsedHours = (Date.now() - createdMs) / (1000 * 60 * 60);
    const targetHours = currentPriority === 'urgent' ? 4 : currentPriority === 'high' ? 8 : 24;

    if (currentStatus === 'resolved' || currentStatus === 'closed') {
      return { label: SLA_THEMES.met.label, bg: SLA_THEMES.met.bg, color: SLA_THEMES.met.color, statusKind: 'met' };
    }
    if (elapsedHours > targetHours) {
      return { label: SLA_THEMES.breached.label, bg: SLA_THEMES.breached.bg, color: SLA_THEMES.breached.color, statusKind: 'breached' };
    }
    const remainingHours = Math.max(1, Math.round(targetHours - elapsedHours));
    return { label: `${remainingHours}h remaining`, bg: SLA_THEMES.warning.bg, color: SLA_THEMES.warning.color, statusKind: 'warning' };
  };

  const callerName = callerInfo?.name || ticket?.customer_name || 'Customer';
  const callerPhone = callerInfo?.phone || '';
  const callerEmail = callerInfo?.email || '';
  const callerDesignation = callerInfo?.designation || 'Primary Contact';
  const callerDept = callerInfo?.department || '';

  const orgName = businessInfo?.legalName || businessInfo?.tradeName || ticket?.organisation_name || ticket?.customer_name || 'Organisation';
  const parentOrgName = businessInfo?.parentOrgName || (ticket as any)?.parent_organisation_name || '';
  const orgGstin = businessInfo?.gstin || '';
  const branchCode = businessInfo?.branchCode || '';
  const subscriptionName = subscriptionInfo?.name || ticket?.subscription_name || '';
  const subscriptionLicense = subscriptionInfo?.license || '';
  const subscriptionStatus = subscriptionInfo?.status || '';
  const subscriptionValidUntil = subscriptionInfo?.validUntil || '';
  const subscriptionResources = subscriptionInfo?.resources;

  const nameParts = callerName.trim().split(' ');
  const callerInitials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase() : callerName.slice(0, 2).toUpperCase();

  return {
    internalNoteText,
    setInternalNoteText,
    isSubmittingNote,
    activeLevel,
    currentStatus,
    currentPriority,
    currentVisitRequired,
    handleStatusClick,
    handlePriorityClick,
    handleLevelClick,
    handleNoteSubmit,
    createdDateStr,
    slaBadge: getSlaBadge(),
    callerName,
    callerPhone,
    callerEmail,
    callerDesignation,
    callerDept,
    orgName,
    parentOrgName,
    orgGstin,
    branchCode,
    subscriptionName,
    subscriptionLicense,
    subscriptionStatus,
    subscriptionValidUntil,
    subscriptionResources,
    callerInitials,
  };
}
