import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CustomerTicketSummary, TicketChatMessage } from '../../../types/customerSupport';

export interface UseTicketChatRoomOptions {
  ticket: CustomerTicketSummary;
  messages: TicketChatMessage[];
  onSendMessage: (text: string) => void | Promise<any>;
  onResolveTicket?: () => void;
}

export function useTicketChatRoom({
  messages,
  onSendMessage,
}: UseTicketChatRoomOptions) {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = useCallback((e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;

    setInputText('');
    setIsSending(true);
    try {
      const res = onSendMessage(trimmed);
      if (res && typeof res.then === 'function') {
        res.finally(() => setIsSending(false));
      } else {
        setIsSending(false);
      }
    } catch {
      setIsSending(false);
    }
  }, [inputText, isSending, onSendMessage]);

  return {
    inputText,
    setInputText,
    isSending,
    messagesEndRef,
    handleSend,
  };
}

