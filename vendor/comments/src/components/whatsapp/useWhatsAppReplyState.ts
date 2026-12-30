import { useCallback, useEffect, useRef, useState } from 'react';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble';
import { scrollToAndFlashMessage } from './messageBubbleHelpers';

interface UseWhatsAppReplyStateOptions {
  replyRequest?: { seq: number; message: WhatsAppMessageProps } | null;
  onReplyQuoteFallback?: (targetMsgId: string) => boolean | void;
  onScrolledUp: () => void;
}

/**
 * Shared reply-target and quote-jump controller for desktop and mobile WhatsAppChatRoom views.
 */
export function useWhatsAppReplyState({
  replyRequest,
  onReplyQuoteFallback,
  onScrolledUp,
}: UseWhatsAppReplyStateOptions) {
  const [replyingTo, setReplyingTo] = useState<WhatsAppMessageProps | null>(null);
  const lastReplyRequestSeqRef = useRef<number>(0);

  useEffect(() => {
    if (replyRequest && replyRequest.seq !== lastReplyRequestSeqRef.current) {
      lastReplyRequestSeqRef.current = replyRequest.seq;
      setReplyingTo(replyRequest.message);
    }
  }, [replyRequest]);

  const handleReplyQuoteClick = useCallback(
    (targetMsgId: string) => {
      if (scrollToAndFlashMessage(targetMsgId)) {
        onScrolledUp();
        return;
      }
      if (onReplyQuoteFallback?.(targetMsgId)) {
        onScrolledUp();
      }
    },
    [onReplyQuoteFallback, onScrolledUp]
  );

  return {
    replyingTo,
    setReplyingTo,
    handleReplyQuoteClick,
  };
}
