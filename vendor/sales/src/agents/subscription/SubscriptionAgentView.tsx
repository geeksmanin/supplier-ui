import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, CheckCheck, ShieldCheck } from 'lucide-react';
import { AgentConfig, AgentContext, AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { useSubscriptionAgent, CustomerSubscriptionItem } from './hooks/useSubscriptionAgent';
import { SubscriptionListCard } from './components/SubscriptionChatCards';
import { SubscriptionChatInputBar } from './components/SubscriptionChatInputBar';

export interface SubscriptionAgentViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
}

interface ChatMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_type?: 'subscription_list' | 'renewal_prompt';
  card_data?: any;
}

export const SubscriptionAgentView: React.FC<SubscriptionAgentViewProps> = ({
  agent,
  context,
  onBack,
}) => {
  const { subscriptions, loading: subsLoading, fetchSubscriptions, renewSubscription, renewing } =
    useSubscriptionAgent(context?.customerId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-subscription',
      sender_type: 'agent',
      sender_name: 'Subscriptions & Licenses Agent',
      body: `Hello ${context?.userName || 'there'}! I am your License & Subscription Assistant. You can inspect your active software licenses, check seat allocations, and manage renewals directly here in chat.`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleCopyLicense = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    if (context?.showToast) context.showToast('License key copied to clipboard', 'success');
  };

  const handleRenew = async (sub: CustomerSubscriptionItem) => {
    try {
      await renewSubscription(sub.id);
      setMessages((prev) => [
        ...prev,
        {
          id: `renewed-${Date.now()}`,
          sender_type: 'agent',
          sender_name: 'Subscriptions & Licenses Agent',
          body: `✅ Renewal request initiated for ${sub.subscription_name} (License #${sub.license_number}). An invoice has been dispatched to your billing contact.`,
          created_at: new Date().toISOString(),
        },
      ]);
      if (context?.showToast) context.showToast('Renewal initiated successfully!', 'success');
    } catch (err: any) {
      if (context?.showToast) context.showToast(err?.message || 'Failed to renew subscription', 'error');
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setLoading(true);

    const lower = textToSend.toLowerCase();

    try {
      if (lower.includes('plan') || lower.includes('license') || lower.includes('active') || lower.includes('subscription')) {
        const fresh = await fetchSubscriptions();
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: fresh.length > 0
              ? `You currently have ${fresh.length} active software subscription(s) registered under your organisation:`
              : 'There are no active software subscriptions on file for your account. You can acquire new software licenses through our Sales Agent.',
            created_at: new Date().toISOString(),
            card_type: fresh.length > 0 ? 'subscription_list' : undefined,
          },
        ]);
      } else if (lower.includes('renew') || lower.includes('expiry') || lower.includes('extend')) {
        const fresh = await fetchSubscriptions();
        if (fresh.length > 0) {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Subscriptions & Licenses Agent',
              body: 'Select the subscription below to trigger early renewal:',
              created_at: new Date().toISOString(),
              card_type: 'subscription_list',
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Subscriptions & Licenses Agent',
              body: 'No active subscriptions found to renew.',
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } else if (lower.includes('seat') || lower.includes('user') || lower.includes('staff')) {
        const fresh = await fetchSubscriptions();
        const totalSeats = fresh.reduce((sum, s) => sum + s.quantity, 0);
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: `Your registered license plans provide a total of ${totalSeats} user seats. To add additional staff seats, you can submit a change request or reach out to your account coordinator.`,
            created_at: new Date().toISOString(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: 'I can assist you with active licenses, renewals, and user seats. Tap one of the quick options below to get started:',
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#efeae2',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* WhatsApp Teal Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#008069',
          color: '#ffffff',
          padding: '10px 16px',
          flexShrink: 0,
          zIndex: 40,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px',
                cursor: 'pointer',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
              }}
              aria-label="Back to chats"
            >
              <ArrowLeft size={22} />
            </button>
          )}

          <AgentAvatar
            size={40}
            icon="📜"
            bg="#fef3c7"
            isVerified={true}
          />

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>
                Subscriptions & Licenses
              </span>
              <VerifiedBlueTick size={14} />
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
              License Key & Renewal Manager · 24/7 Available
            </span>
          </div>
        </div>
      </header>

      {/* Quick Action Chips */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '8px 14px',
          overflowX: 'auto',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          scrollbarWidth: 'none',
          flexShrink: 0,
          zIndex: 10,
        }}
      >
        <button
          onClick={() => handleSend('Show my active software subscriptions and license numbers')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>📜</span>
          <span>View Active Plans</span>
        </button>

        <button
          onClick={() => handleSend('How do I renew my subscription?')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>🔄</span>
          <span>Renew Subscription</span>
        </button>

        <button
          onClick={() => handleSend('I want to check my staff seat quota')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>👥</span>
          <span>Staff Seats</span>
        </button>
      </div>

      {/* Chat Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.sender_type === 'user';

          return (
            <div
              key={msg.id}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                borderRadius: '14px',
                borderTopRightRadius: isUser ? '2px' : '14px',
                borderTopLeftRadius: isUser ? '14px' : '2px',
                padding: '10px 14px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {!isUser && (
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#008069' }}>
                  {msg.sender_name}
                </div>
              )}

              <div style={{ fontSize: '14px', color: '#111b21', lineHeight: 1.45 }}>
                {msg.body}
              </div>

              {/* Interactive Subscription Cards */}
              {msg.card_type === 'subscription_list' && (
                <SubscriptionListCard
                  subsLoading={subsLoading}
                  subscriptions={subscriptions}
                  copiedId={copiedId}
                  renewing={renewing}
                  onCopyLicense={handleCopyLicense}
                  onRenew={handleRenew}
                />
              )}

              <div
                style={{
                  fontSize: '11px',
                  color: '#667781',
                  alignSelf: 'flex-end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginTop: '2px',
                }}
              >
                <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {isUser && <CheckCheck size={14} color="#53bdeb" />}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              borderTopLeftRadius: '2px',
              padding: '10px 14px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite 0.2s' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite 0.4s' }} />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <SubscriptionChatInputBar
        inputText={inputText}
        setInputText={setInputText}
        loading={loading}
        onSend={() => handleSend()}
      />
    </div>
  );
};
