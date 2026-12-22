import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Star,
  CheckCircle,
  ShieldCheck,
  FileText,
  Package,
  Repeat,
  Scale,
  Edit3,
  Building,
  MapPin,
  Users,
} from 'lucide-react';
import { BusinessOverviewData } from '../../cards/types';
import { WhatsAppBusinessCard } from '../../cards/WhatsAppBusinessCard';
import { PROFILE_SHEET_TITLES } from './BusinessProfileSheetModal.types';
import {
  ActiveOpType,
  BusinessProfileChatOps,
  ChatOpEntry,
  OP_PROMPTS,
} from './BusinessProfileChatOps';
import '../../cards/ProfileAgentCards.css';

export interface BusinessProfileStreamProps {
  business: BusinessOverviewData;
  onBack?: () => void;
  onBusinessUpdated?: (updated: Partial<BusinessOverviewData>) => void;
  isPrimary?: boolean;
  onSetPrimary?: () => void;
  hasMultipleBusinesses?: boolean;
  onEdit?: () => void;
  hideChatActions?: boolean;
  canManage?: boolean;
  scope?: 'customer' | 'staff';
}

export const BusinessProfileStream: React.FC<BusinessProfileStreamProps> = ({
  business,
  onBack,
  onBusinessUpdated,
  isPrimary = false,
  onSetPrimary,
  onEdit,
  hideChatActions = false,
  canManage = true,
  scope = 'customer',
}) => {
  const [chatOps, setChatOps] = useState<ChatOpEntry[]>([]);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const opSeqRef = useRef(0);

  // Reset inline chat operations when switching businesses
  useEffect(() => {
    setChatOps([]);
  }, [business.id]);

  // Smoothly scroll to newly appended chat operation
  useEffect(() => {
    if (chatOps.length > 0) {
      streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [chatOps.length]);

  const openInlineOp = useCallback((type: ActiveOpType) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatOps((prev) => {
      const filtered = prev.filter((item) => item.type !== type);
      opSeqRef.current += 1;
      return [
        ...filtered,
        {
          id: `op-${type}-${opSeqRef.current}`,
          type,
          prompt: OP_PROMPTS[type] || PROFILE_SHEET_TITLES[type],
          timestamp: timeStr,
        },
      ];
    });
  }, []);

  const closeInlineOp = useCallback((type: ActiveOpType) => {
    setChatOps((prev) => prev.filter((item) => item.type !== type));
  }, []);

  // Associated entities preloaded on business object
  const anyBiz = business as any;
  const statutory = anyBiz.statutory_info || anyBiz.StatutoryInfo || null;
  const addresses = anyBiz.addresses || anyBiz.Addresses || [];
  const contacts = anyBiz.contacts || anyBiz.Contacts || [];
  const primaryContact = contacts.find((c: any) => c.is_poc || c.is_primary) || contacts[0] || null;
  const bankAccounts = anyBiz.bank_accounts || anyBiz.BankAccounts || [];
  const primaryBank = bankAccounts.find((b: any) => b.is_primary) || bankAccounts[0] || null;

  const activeOpType = chatOps.length > 0 ? chatOps[chatOps.length - 1].type : null;

  return (
    <div className="profile-stream-container">
      {/* 1. Header */}
      <div className="profile-stream-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
          {onBack && (
            <button
              type="button"
              className="profile-stream-header-back"
              onClick={onBack}
              aria-label="Back to businesses"
              title="Back to businesses"
            >
              <ArrowLeft size={20} />
            </button>
          )}

          <div
            className="profile-avatar-circle"
            style={{
              width: '36px',
              height: '36px',
              fontSize: '14px',
              backgroundColor: 'var(--primary-subtle)',
              color: 'var(--primary)',
            }}
          >
            {business.name ? business.name.charAt(0).toUpperCase() : 'B'}
          </div>

          <div className="profile-stream-header-info">
            <div className="profile-stream-header-name">
              <span>{business.trade_name || business.name}</span>
              <ShieldCheck size={16} color="var(--success)" />
            </div>
            <div className="profile-stream-header-sub">
              {business.short_address || 'Verified Business Entity'}
              {business.gstin ? ` • GST: ${business.gstin}` : ''}
            </div>
          </div>
        </div>

        <div>
          {isPrimary ? (
            <span className="profile-badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle size={12} /> Primary
            </span>
          ) : onSetPrimary ? (
            <button
              type="button"
              onClick={onSetPrimary}
              className="profile-card-btn-action"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '8px',
                border: '1px solid var(--primary)',
                backgroundColor: 'rgba(0, 122, 255, 0.05)',
              }}
            >
              <Star size={12} /> Set Primary
            </button>
          ) : null}
        </div>
      </div>

      {/* 2. Stream Canvas */}
      <div className="profile-stream-scroll">
        <div style={{ textAlign: 'center', margin: '4px 0 8px 0' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 600,
              padding: '3px 10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              color: 'var(--text-secondary)',
            }}
          >
            Official Enterprise Profile
          </span>
        </div>

        {/* Central WhatsApp Business Card (Max Width 100%) */}
        <WhatsAppBusinessCard
          business={business}
          statutory={statutory}
          addresses={addresses}
          primaryContact={primaryContact}
          bankAccount={primaryBank}
          isPrimary={isPrimary}
          onEdit={canManage ? (onEdit || (() => openInlineOp('edit'))) : undefined}
          onManageStatutory={canManage ? () => openInlineOp('statutory') : undefined}
          onManageAddresses={canManage ? () => openInlineOp('address') : undefined}
          onManageContacts={() => openInlineOp('contacts')}
          onSetPrimary={canManage ? onSetPrimary : undefined}
        />

        {/* Quick Options directly below Profile Card */}
        {!hideChatActions && (
          <div
            data-testid="business-quick-actions"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '6px',
              maxWidth: '680px',
              width: '100%',
              marginTop: '6px',
              marginBottom: '8px',
            }}
          >
            {[
              { key: 'invoices' as ActiveOpType, label: 'Invoices', icon: <FileText size={14} />, onClick: () => openInlineOp('invoices') },
              { key: 'orders' as ActiveOpType, label: 'Orders', icon: <Package size={14} />, onClick: () => openInlineOp('orders') },
              { key: 'subscriptions' as ActiveOpType, label: 'Subscriptions', icon: <Repeat size={14} />, onClick: () => openInlineOp('subscriptions') },
              { key: 'ledger' as ActiveOpType, label: 'Ledger', icon: <Scale size={14} />, onClick: () => openInlineOp('ledger') },
              { key: 'edit' as ActiveOpType, label: 'Edit', icon: <Edit3 size={14} />, onClick: () => (onEdit ? onEdit() : openInlineOp('edit')) },
              { key: 'statutory' as ActiveOpType, label: 'Statutory', icon: <Building size={14} />, onClick: () => openInlineOp('statutory') },
              { key: 'address' as ActiveOpType, label: 'Addresses', icon: <MapPin size={14} />, onClick: () => openInlineOp('address') },
              { key: 'contacts' as ActiveOpType, label: 'Team', icon: <Users size={14} />, onClick: () => openInlineOp('contacts') },
            ].map((item) => {
              const isActive = activeOpType === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '3px',
                    padding: '7px 4px',
                    borderRadius: '10px',
                    border: isActive ? '1.5px solid var(--primary, #008069)' : '1px solid var(--border-color, #E2E8F0)',
                    backgroundColor: isActive ? 'var(--primary-subtle, #E7FCE3)' : 'var(--color-surface, #FFFFFF)',
                    color: isActive ? 'var(--primary, #008069)' : 'var(--text-primary, #111B21)',
                    fontSize: '10.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 1.5px rgba(11, 20, 26, 0.06)',
                  }}
                >
                  <span style={{ color: 'var(--primary, #008069)', display: 'flex' }}>{item.icon}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Inline Chat-Style Operations Stream (No Popups) */}
        <BusinessProfileChatOps
          chatOps={chatOps}
          business={business}
          addresses={addresses}
          contacts={contacts}
          canManage={canManage}
          scope={scope}
          onBusinessUpdated={onBusinessUpdated}
          onSetPrimary={onSetPrimary}
          onCloseOp={closeInlineOp}
        />

        <div ref={streamEndRef} />
      </div>
    </div>
  );
};
