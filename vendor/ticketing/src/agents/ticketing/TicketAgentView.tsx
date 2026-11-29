import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, CheckCheck, Ticket, AlertCircle, CheckCircle2, Clock, Loader2, ArrowRight } from 'lucide-react';
import { AgentConfig, AgentContext, AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { useTicketingAgent, CustomerTicketItem } from './hooks/useTicketingAgent';

export interface TicketAgentViewProps {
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
  card_type?: 'ticket_card' | 'ticket_list';
  card_data?: any;
}

export const TicketAgentView: React.FC<TicketAgentViewProps> = ({
  agent,
  context,
  onBack,
}) => {
  const { tickets, loading: ticketsLoading, fetchTickets, createTicket, creating } =
    useTicketingAgent(context?.customerId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-ticket',
      sender_type: 'agent',
      sender_name: 'Help & Support Desk',
      body: `Hello ${context?.userName || 'there'}! I am your 24/7 Technical Support Assistant. You can describe any issue or inquiry directly in this chat, and I will log and track your support tickets.`,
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
  }, [messages, loading]);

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
      if (lower.includes('list') || lower.includes('my tickets') || lower.includes('open ticket') || lower.includes('history')) {
        const fresh = await fetchTickets();
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Desk',
            body: fresh.length > 0
              ? `You have ${fresh.length} ticket(s) recorded in your support history:`
              : 'You have no open or past tickets on record. To report an issue, simply describe it in this chat.',
            created_at: new Date().toISOString(),
            card_type: fresh.length > 0 ? 'ticket_list' : undefined,
          },
        ]);
      } else if (lower.includes('issue') || lower.includes('bug') || lower.includes('problem') || lower.includes('error') || lower.includes('help') || lower.includes('raise') || lower.includes('delay') || lower.includes('not working')) {
        // Create a real ticket from user message
        const newTicket = await createTicket({
          title: textToSend.length > 80 ? textToSend.substring(0, 77) + '...' : textToSend,
          description: textToSend,
          category: categorizeIssue(textToSend),
          priority: textToSend.includes('urgent') || textToSend.includes('critical') ? 'urgent' : 'medium',
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Desk',
            body: `I have logged your request as ticket #${newTicket.ticket_number}. Our support coordinators have been notified.`,
            created_at: new Date().toISOString(),
            card_type: 'ticket_card',
            card_data: newTicket,
          },
        ]);

        if (context?.showToast) {
          context.showToast(`Ticket #${newTicket.ticket_number} created successfully`, 'success');
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Desk',
            body: 'You can report an issue, ask a billing or logistics query, or inspect active tickets. Feel free to describe your issue or select a quick option below:',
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
            icon="🎧"
            bg="#e0f2fe"
            isVerified={true}
          />

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>
                Help & Support Desk
              </span>
              <VerifiedBlueTick size={14} />
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
              Ticket Resolution & Inquiries · 24/7 Available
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
          onClick={() => handleSend('Show my active support tickets')}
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
          <span>📋</span>
          <span>My Tickets</span>
        </button>

        <button
          onClick={() => handleSend('I have an issue with shipment dispatch')}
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
          <span>🚚</span>
          <span>Delivery Issue</span>
        </button>

        <button
          onClick={() => handleSend('I have an invoice or billing query')}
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
          <span>💳</span>
          <span>Billing Inquiry</span>
        </button>
      </div>

      {/* Chat Stream */}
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

              {/* Single Ticket Card */}
              {msg.card_type === 'ticket_card' && msg.card_data && (
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    marginTop: '4px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#0284c7' }}>
                      #{msg.card_data.ticket_number}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '10px',
                        backgroundColor: '#e0f2fe',
                        color: '#0369a1',
                        textTransform: 'capitalize',
                      }}
                    >
                      {msg.card_data.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                    {msg.card_data.title}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                    Category: {msg.card_data.category} · Priority: {msg.card_data.priority}
                  </div>
                </div>
              )}

              {/* Ticket List Cards */}
              {msg.card_type === 'ticket_list' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                  {ticketsLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', color: '#64748b', fontSize: '13px' }}>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Loading tickets from server...</span>
                    </div>
                  ) : tickets.length === 0 ? (
                    <div style={{ padding: '10px', color: '#64748b', fontSize: '13px' }}>
                      No support tickets found.
                    </div>
                  ) : (
                    tickets.map((t) => (
                      <div
                        key={t.id}
                        style={{
                          backgroundColor: '#f8fafc',
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0284c7' }}>
                            #{t.ticket_number}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              padding: '2px 6px',
                              borderRadius: '8px',
                              backgroundColor: t.status === 'resolved' ? '#dcfce7' : '#e0f2fe',
                              color: t.status === 'resolved' ? '#15803d' : '#0369a1',
                              textTransform: 'capitalize',
                            }}
                          >
                            {t.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#1e293b' }}>
                          {t.title}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          {t.category} · {new Date(t.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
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

      {/* Input Bar */}
      <footer
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          backgroundColor: '#f0f2f5',
          borderTop: '1px solid #e2e8f0',
          flexShrink: 0,
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Describe your issue or type question..."
          style={{
            flex: 1,
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '24px',
            padding: '10px 16px',
            fontSize: '14px',
            outline: 'none',
          }}
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: inputText.trim() && !loading ? '#008069' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() && !loading ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.2s ease',
          }}
        >
          <Send size={18} />
        </button>
      </footer>
    </div>
  );
};

function categorizeIssue(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('ship') || t.includes('delivery') || t.includes('courier') || t.includes('dispatch') || t.includes('tracking')) {
    return 'Logistics & Dispatch';
  }
  if (t.includes('invoice') || t.includes('billing') || t.includes('payment') || t.includes('gst') || t.includes('tax')) {
    return 'Billing & Invoicing';
  }
  if (t.includes('license') || t.includes('login') || t.includes('password') || t.includes('account')) {
    return 'Account & Access';
  }
  return 'Technical Support';
}
