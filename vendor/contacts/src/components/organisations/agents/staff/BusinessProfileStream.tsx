import React, { useState } from 'react';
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
  Send,
  Building,
  MapPin,
  Users,
} from 'lucide-react';
import { BusinessOverviewData } from '../../cards/types';
import { WhatsAppBusinessCard } from '../../cards/WhatsAppBusinessCard';
import {
  BusinessProfileSheetModal,
  ProfileSheetType,
} from './BusinessProfileSheetModal';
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
}

interface StreamMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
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
}) => {
  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<StreamMessage[]>([]);

  // Associated entities preloaded on business object
  const anyBiz = business as any;
  const statutory = anyBiz.statutory_info || anyBiz.StatutoryInfo || null;
  const addresses = anyBiz.addresses || anyBiz.Addresses || [];
  const contacts = anyBiz.contacts || anyBiz.Contacts || [];
  const primaryContact = contacts.find((c: any) => c.is_poc || c.is_primary) || contacts[0] || null;
  const bankAccounts = anyBiz.bank_accounts || anyBiz.BankAccounts || [];
  const primaryBank = bankAccounts.find((b: any) => b.is_primary) || bankAccounts[0] || null;

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const userMsg: StreamMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    const lower = trimmed.toLowerCase();
    if (lower.includes('invoice') || lower.includes('bill')) {
      setActiveSheet('invoices');
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: `Opening sales invoices for ${business.trade_name || business.name}...`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else if (lower.includes('order') || lower.includes('po') || lower.includes('so')) {
      setActiveSheet('orders');
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: `Fetching recent sales orders for ${business.trade_name || business.name}...`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else if (lower.includes('sub') || lower.includes('plan') || lower.includes('recurring')) {
      setActiveSheet('subscriptions');
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: `Viewing recurring subscriptions for ${business.trade_name || business.name}...`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else if (lower.includes('ledger') || lower.includes('statement') || lower.includes('balance')) {
      setActiveSheet('ledger');
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: `Retrieving financial ledger statement for ${business.trade_name || business.name}...`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: `Remark noted for ${business.trade_name || business.name}. Select Invoices, Orders, Subscriptions, or Ledger from the pills below.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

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
          onEdit={canManage ? (onEdit || (() => setActiveSheet('edit'))) : undefined}
          onManageStatutory={canManage ? () => setActiveSheet('statutory') : undefined}
          onManageAddresses={canManage ? () => setActiveSheet('address') : undefined}
          onManageContacts={() => setActiveSheet('contacts')}
          onSetPrimary={canManage ? onSetPrimary : undefined}
        />

        {/* Conversational Stream Chat Bubbles (Staff Concierge Mode) */}
        {!hideChatActions &&
          messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                justifyContent: m.sender === 'user' ? 'flex-end' : 'flex-start',
                margin: '4px 0',
              }}
            >
              <div
                style={{
                  maxWidth: '75%',
                  padding: '8px 12px',
                  borderRadius: m.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  backgroundColor: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-card)',
                  color: m.sender === 'user' ? 'var(--bg-card)' : 'var(--text-primary)',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                  border: m.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  fontSize: 13,
                }}
              >
                <div>{m.text}</div>
                <div
                  style={{
                    fontSize: 10,
                    color: m.sender === 'user' ? 'rgba(255, 255, 255, 0.75)' : 'var(--text-muted)',
                    textAlign: 'right',
                    marginTop: 4,
                  }}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

        {/* Action Sheets / Modals */}
        <BusinessProfileSheetModal
          activeSheet={activeSheet}
          business={business}
          addresses={addresses}
          contacts={contacts}
          canManage={canManage}
          onClose={() => setActiveSheet(null)}
          onBusinessUpdated={onBusinessUpdated}
          onSetPrimary={onSetPrimary}
        />
      </div>

      {/* 3. Redesigned 2-Tier Bottom Chat Bar (Agent Stock Standard) */}
      {!hideChatActions && (
        <div className="profile-chat-bottom-container">
          {/* Tier 1: Action Pills Row */}
          <div className="profile-party-actions-tier">
            <button
              type="button"
              className={`profile-party-action-chip ${activeSheet === 'invoices' ? 'active' : ''}`}
              onClick={() => setActiveSheet('invoices')}
            >
              <FileText size={13} />
              <span>Invoices</span>
            </button>

            <button
              type="button"
              className={`profile-party-action-chip ${activeSheet === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveSheet('orders')}
            >
              <Package size={13} />
              <span>Orders</span>
            </button>

            <button
              type="button"
              className={`profile-party-action-chip ${activeSheet === 'subscriptions' ? 'active' : ''}`}
              onClick={() => setActiveSheet('subscriptions')}
            >
              <Repeat size={13} />
              <span>Subscriptions</span>
            </button>

            <button
              type="button"
              className={`profile-party-action-chip ${activeSheet === 'ledger' ? 'active' : ''}`}
              onClick={() => setActiveSheet('ledger')}
            >
              <Scale size={13} />
              <span>Ledger</span>
            </button>

            <button
              type="button"
              className="profile-party-action-chip"
              onClick={() => (onEdit ? onEdit() : setActiveSheet('edit'))}
            >
              <Edit3 size={13} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              className="profile-party-action-chip"
              onClick={() => setActiveSheet('statutory')}
            >
              <Building size={13} />
              <span>Statutory</span>
            </button>

            <button
              type="button"
              className="profile-party-action-chip"
              onClick={() => setActiveSheet('address')}
            >
              <MapPin size={13} />
              <span>Addresses</span>
            </button>

            <button
              type="button"
              className="profile-party-action-chip"
              onClick={() => setActiveSheet('contacts')}
            >
              <Users size={13} />
              <span>Team</span>
            </button>
          </div>

          {/* Tier 2: Conversational Chat Input Form */}
          <form onSubmit={handleSendMessage} className="profile-chat-input-tier">
            <input
              type="text"
              className="profile-chat-input-box"
              placeholder="Ask a question or request invoices, orders, ledger, or subscriptions..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />

            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="profile-chat-send-btn"
              title="Send Message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
