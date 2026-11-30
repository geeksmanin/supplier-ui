import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowRight, ShieldCheck, Key, Users, RefreshCw } from 'lucide-react';
import { AgentTabProps } from '@geeksman/core-ui';

interface SubscriptionMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_data?: {
    type: 'renew_plan' | 'view_subscriptions' | 'add_seats';
    title?: string;
    subscriptionName?: string;
    buttonText?: string;
  };
}

export const SubscriptionChatTab: React.FC<AgentTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const [messages, setMessages] = useState<SubscriptionMessage[]>([
    {
      id: 'welcome-subscription',
      sender_type: 'agent',
      sender_name: 'Subscriptions & Licenses Agent',
      body: `Welcome ${context?.userName || 'there'}! I manage your active Geeksman ERP software subscriptions, license numbers, and renewals. How may I assist you today?`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: SubscriptionMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const lower = textToSend.toLowerCase();

      if (lower.includes('renew') || lower.includes('expiry') || lower.includes('extend')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: 'Your primary Geeksman ERP Enterprise subscription is active with 248 days remaining. You can renew early with an annual discount.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'renew_plan',
              subscriptionName: 'Geeksman ERP Multi-Branch Enterprise',
              title: 'Annual Renewal Plan Available',
              buttonText: 'Renew Subscription →',
            },
          },
        ]);
      } else if (lower.includes('license') || lower.includes('subscription') || lower.includes('active') || lower.includes('plan')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: 'You have 2 active software subscriptions registered under your organization. View full license numbers, dates, and seat allocations in the SUBSCRIPTIONS tab.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'view_subscriptions',
              title: '2 Active Software Subscriptions',
              buttonText: 'Inspect Subscriptions Tab →',
            },
          },
        ]);
      } else if (lower.includes('seat') || lower.includes('user') || lower.includes('add staff')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: 'You are currently utilizing 18 out of 25 staff seats. You can add extra user seats in increments of 5.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'add_seats',
              title: 'Add 5 Staff Seats (+₹2,500/mo)',
              buttonText: 'Request Seat Upgrade →',
            },
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Subscriptions & Licenses Agent',
            body: 'Thank you for your inquiry. For custom enterprise subscriptions or multi-company billing, feel free to contact our accounts manager.',
            created_at: new Date().toISOString(),
          },
        ]);
      }
    }, 600);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#efeae2',
        backgroundImage: 'radial-gradient(rgba(0,0,0,0.03) 1px, transparent 0)',
        backgroundSize: '16px 16px',
      }}
    >
      {/* Quick Action Chips */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '10px 14px',
          overflowX: 'auto',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          scrollbarWidth: 'none',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => handleSend('Show my active software subscriptions and license numbers')}
          style={{
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1d4ed8',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            whiteSpace: 'nowrap',
          }}
        >
          <Key size={14} /> Active Subscriptions
        </button>
        <button
          onClick={() => handleSend('How do I renew my subscription?')}
          style={{
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            color: '#475569',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          🔄 Plan Renewal
        </button>
        <button
          onClick={() => handleSend('I want to add more staff seats')}
          style={{
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            color: '#475569',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          👥 Add Seats
        </button>
      </div>

      {/* Messages Feed */}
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
                maxWidth: '85%',
                backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                borderRadius: '14px',
                borderTopRightRadius: isUser ? '2px' : '14px',
                borderTopLeftRadius: isUser ? '14px' : '2px',
                padding: '10px 14px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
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

              {/* Action Cards */}
              {msg.card_data && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#111b21', marginBottom: '6px' }}>
                    {msg.card_data.title}
                  </div>
                  <button
                    onClick={() => {
                      if (msg.card_data?.type === 'renew_plan') {
                        onNavigateToTab('subscriptions');
                      } else {
                        onNavigateToTab('subscriptions');
                      }
                    }}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '8px',
                      borderRadius: '6px',
                      backgroundColor: '#008069',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                    }}
                  >
                    <span>{msg.card_data.buttonText || 'Open Details'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              <div
                style={{
                  fontSize: '10px',
                  color: '#667781',
                  alignSelf: 'flex-end',
                  marginTop: '2px',
                }}
              >
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          );
        })}
        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '8px 14px',
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              fontSize: '12px',
              color: '#667781',
            }}
          >
            Agent is typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div
        style={{
          padding: '10px 14px',
          backgroundColor: '#f0f2f5',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          borderTop: '1px solid #d1d7db',
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Ask about subscriptions, renewals, or license numbers..."
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: '24px',
            border: 'none',
            outline: 'none',
            fontSize: '14px',
            backgroundColor: '#ffffff',
          }}
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: inputText.trim() ? '#008069' : '#e2e8f0',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() ? 'pointer' : 'default',
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
