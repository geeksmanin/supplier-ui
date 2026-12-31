import { useState, useRef, useEffect } from 'react';
import { AgentContext } from '@geeksman/core-ui';
import { useTicketingAgent } from '../hooks/useTicketingAgent';

export interface ChatMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_type?: 'ticket_card' | 'ticket_list';
  card_data?: any;
}

export function categorizeIssue(text: string): string {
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

export function useTicketAgentChat(context: AgentContext) {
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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
      } else if (
        lower.includes('issue') ||
        lower.includes('bug') ||
        lower.includes('problem') ||
        lower.includes('error') ||
        lower.includes('help') ||
        lower.includes('raise') ||
        lower.includes('delay') ||
        lower.includes('not working')
      ) {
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

  return {
    tickets,
    ticketsLoading,
    creating,
    messages,
    inputText,
    setInputText,
    loading,
    messagesEndRef,
    handleSend,
  };
}
