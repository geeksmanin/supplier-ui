import React, { useCallback, useLayoutEffect, useRef } from 'react';

interface MinimalMsg {
  id?: string | number;
}

/**
 * Preserves the user's scroll anchor when older messages are prepended to the top
 * of a chat stream, keeping the viewport at the ending of the newly loaded older batch
 * (right above the previously topmost visible message) instead of jumping to index 0.
 */
export function usePrependScrollAnchor(
  containerRef: React.RefObject<HTMLDivElement | null>,
  messages: MinimalMsg[],
  channelId: string
) {
  const prevFirstIdRef = useRef<string | null>(messages[0]?.id != null ? String(messages[0].id) : null);
  const prevLastIdRef = useRef<string | null>(
    messages.length > 0 && messages[messages.length - 1]?.id != null
      ? String(messages[messages.length - 1].id)
      : null
  );
  const prevCountRef = useRef<number>(messages.length);
  const prevChannelRef = useRef<string>(channelId);
  const snapshotRef = useRef<{ scrollHeight: number; scrollTop: number }>({
    scrollHeight: 0,
    scrollTop: 0,
  });
  const wasPrependRef = useRef<boolean>(false);

  const captureScrollSnapshot = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    snapshotRef.current = { scrollHeight: el.scrollHeight, scrollTop: el.scrollTop };
  }, [containerRef]);

  useLayoutEffect(() => {
    const channelChanged = prevChannelRef.current !== channelId;
    const firstId = messages[0]?.id != null ? String(messages[0].id) : null;
    const lastId =
      messages.length > 0 && messages[messages.length - 1]?.id != null
        ? String(messages[messages.length - 1].id)
        : null;

    const isPrepend =
      !channelChanged &&
      prevFirstIdRef.current !== null &&
      firstId !== null &&
      firstId !== prevFirstIdRef.current &&
      lastId !== null &&
      lastId === prevLastIdRef.current &&
      messages.length > prevCountRef.current;

    wasPrependRef.current = isPrepend;

    if (isPrepend && containerRef.current) {
      const el = containerRef.current;
      const delta = el.scrollHeight - snapshotRef.current.scrollHeight;
      if (delta > 0) {
        el.scrollTop = snapshotRef.current.scrollTop + delta;
      }
    }

    prevChannelRef.current = channelId;
    prevFirstIdRef.current = firstId;
    prevLastIdRef.current = lastId;
    prevCountRef.current = messages.length;

    if (containerRef.current) {
      snapshotRef.current = {
        scrollHeight: containerRef.current.scrollHeight,
        scrollTop: containerRef.current.scrollTop,
      };
    }
  }, [messages, channelId, containerRef]);

  return { captureScrollSnapshot, wasPrependRef };
}
