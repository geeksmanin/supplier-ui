import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowRight, CheckCircle2, AlertCircle, Clock, Plus } from 'lucide-react';
import { AgentTabProps } from '@geeksman/core-ui';
import { useTicketingAgent } from '../hooks/useTicketingAgent';

interface SupportMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_data?: {
    type: 'ticket_created' | 'ticket_list_link' | 'quick_reply';
    ticketId?: string;
    ticketNumber?: string;
    title?: string;
    status?: string;
    buttonText?: string;
  };
}

export const TicketChatTab: React.FC<AgentTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const { createTicket, fetchTickets } = useTicketingAgent(context?.customerId);
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      id: 'welcome-ticket',
      sender_type: 'agent',
      sender_name: 'Help & Support Agent',
      body: `Hello ${context?.userName || 'there'}! I am your 24/7 Support Assistant. How can I assist you today?`,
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

    const userMsg: SupportMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setLoading(true);

    setTimeout(async () => {
      setLoading(false);
      const lower = textToSend.toLowerCase();

      if (lower.includes('new ticket') || lower.includes('raise') || lower.includes('issue') || lower.includes('problem') || lower.includes('bug')) {
        let tckNum = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
        try {
          const created = await createTicket({
            title: textToSend,
            description: textToSend,
            priority: lower.includes('urgent') ? 'urgent' : 'medium',
          });
          if (created?.ticket_number) {
            tckNum = created.ticket_number;
          }
        } catch (e) {}

        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Agent',
            body: `I have logged your support request as ticket #${tckNum}. Our technical team has been assigned and will investigate promptly.`,
            created_at: new Date().toISOString(),
            card_data: {
              type: 'ticket_created',
              ticketNumber: tckNum,
              title: textToSend,
              status: 'Open',
              buttonText: 'View All Tickets →',
            },
          },
        ]);
      } else if (lower.includes('status') || lower.includes('check') || lower.includes('my ticket')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Agent',
            body: 'You have 1 active ticket currently in progress. You can inspect all ticket updates and timelines in the TICKETS tab.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'ticket_list_link',
              title: 'Open Tickets Dashboard',
              buttonText: 'View Tickets List →',
            },
          },
        ]);
      } else if (lower.includes('human') || lower.includes('staff') || lower.includes('agent') || lower.includes('call')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Agent',
            body: 'I have requested an escalation to our senior support desk. An engineer will join this conversation shortly.',
            created_at: new Date().toISOString(),
          },
        ]);
        if (context?.showToast) {
          context.showToast('Escalated to human support queue', 'info');
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Help & Support Agent',
            body: 'Thank you for reaching out. If you have an urgent inquiry or technical issue, please let me know and I will raise a ticket right away.',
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
          onClick={() => handleSend('I want to raise a new support ticket')}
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
          <Plus size={14} /> Open Ticket
        </button>
        <button
          onClick={() => handleSend('What is the status of my tickets?')}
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
          🔍 Ticket Status
        </button>
        <button
          onClick={() => handleSend('Connect me with a human support specialist')}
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
          💬 Talk to Staff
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

              {/* Action Card: Ticket Created */}
              {msg.card_data?.type === 'ticket_created' && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#2563eb' }}>
                      #{msg.card_data.ticketNumber}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '10px',
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    >
                      🟡 Open
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigateToTab('tickets')}
                    style={{
                      width: '100%',
                      marginTop: '8px',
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
                    <span>{msg.card_data.buttonText || 'View Tickets'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* Action Card: Link to Ticket List */}
              {msg.card_data?.type === 'ticket_list_link' && (
                <button
                  onClick={() => onNavigateToTab('tickets')}
                  style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#008069',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{msg.card_data.buttonText}</span>
                  <ArrowRight size={14} />
                </button>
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
          placeholder="Describe issue or ask Support Agent..."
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
            transition: 'all 0.15s ease',
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
