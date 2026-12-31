import { useState, useEffect, useCallback, useRef } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import {
  flushOutbox,
  getOutboxSummary,
  retryFailedOutboxMessages,
  subscribeToSamwadDB,
  OutboxSummary,
} from '../store/samwadStore';

async function postOutboxEndpoint(endpoint: string, payload: any) {
  const res = await apiClient.post(endpoint, payload);
  return res.data?.data || res.data;
}

export function useOutboxSummary(conversationId?: string) {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<OutboxSummary>({ total: 0, pending: 0, failed: 0 });
  const [isFlushing, setIsFlushing] = useState<boolean>(false);

  const cleanConvId = conversationId
    ? conversationId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '')
    : undefined;

  const refreshSummary = useCallback(async () => {
    const next = await getOutboxSummary(cleanConvId);
    setSummary(next);
  }, [cleanConvId]);

  useEffect(() => {
    let mounted = true;
    getOutboxSummary(cleanConvId).then((next) => {
      if (mounted) setSummary(next);
    });

    const unsub = subscribeToSamwadDB((event) => {
      if (
        event.type === 'OUTBOX_CHANGED' ||
        event.type === 'OUTBOX_DELIVERED' ||
        event.type === 'CLEAR'
      ) {
        getOutboxSummary(cleanConvId).then((next) => {
          if (mounted) setSummary(next);
        });
      }
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [cleanConvId]);

  const flushNow = useCallback(
    async (retryFailed = true) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { sent: 0, failed: 0, skipped: 0 };
      }
      setIsFlushing(true);
      try {
        if (retryFailed) {
          await retryFailedOutboxMessages(cleanConvId);
        }
        const result = await flushOutbox(postOutboxEndpoint, {
          forceAll: true,
          conversationId: cleanConvId,
        });
        await refreshSummary();
        return result;
      } finally {
        setIsFlushing(false);
      }
    },
    [cleanConvId, refreshSummary]
  );

  const retryWithFeedback = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showToast('You are offline. Queued messages will send when connected.', 'warning');
      return { sent: 0, failed: 0, skipped: 0 };
    }
    const res = await flushNow(true);
    if (res.sent > 0) {
      showToast(res.sent === 1 ? '1 queued message sent' : `${res.sent} queued messages sent`, 'success');
    } else if (res.failed > 0) {
      showToast('Some messages could not be sent yet. Please check your connection.', 'warning');
    } else {
      showToast('All queued messages are already synced', 'info');
    }
    return res;
  }, [flushNow, showToast]);

  return {
    ...summary,
    isFlushing,
    flushNow,
    retryWithFeedback,
    refreshSummary,
  };
}

const OUTBOX_RETRY_POLL_MS = 10000;

export function useGlobalOutboxSync(enabled: boolean) {
  const { showToast } = useToast();
  const [hasPending, setHasPending] = useState(false);
  const mountedRef = useRef(true);

  const runDrain = useCallback(async (forceAll: boolean) => {
    if (!enabled) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    const summary = await getOutboxSummary();
    if (mountedRef.current) {
      setHasPending(summary.pending > 0);
    }
    if (summary.total === 0) return;
    if (!forceAll && summary.pending === 0) return;

    const result = await flushOutbox(postOutboxEndpoint, { forceAll });
    const after = await getOutboxSummary();
    if (mountedRef.current) {
      setHasPending(after.pending > 0);
    }
    if (result.sent > 0 && mountedRef.current) {
      showToast(
        result.sent === 1
          ? '1 queued message sent'
          : `${result.sent} queued messages sent`,
        'success'
      );
    }
  }, [enabled, showToast]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    runDrain(false).catch(() => {});

    const unsub = subscribeToSamwadDB((event) => {
      if (
        event.type === 'OUTBOX_CHANGED' ||
        event.type === 'OUTBOX_DELIVERED' ||
        event.type === 'CLEAR'
      ) {
        getOutboxSummary().then((summary) => {
          if (mountedRef.current) {
            setHasPending(summary.pending > 0);
          }
        });
      }
    });

    const handleOnline = () => {
      runDrain(true).catch(() => {});
    };

    const handleFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      runDrain(false).catch(() => {});
    };

    const handleLogin = () => {
      runDrain(true).catch(() => {});
    };

    const handleManualFlush = async (e: Event) => {
      const detail = (e as CustomEvent<{ retryFailed?: boolean; conversationId?: string }>).detail;
      if (detail?.retryFailed) {
        await retryFailedOutboxMessages(detail.conversationId);
      }
      await runDrain(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    window.addEventListener('app_login_event', handleLogin);
    window.addEventListener('samwad_manual_outbox_flush', handleManualFlush);

    return () => {
      unsub();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.removeEventListener('app_login_event', handleLogin);
      window.removeEventListener('samwad_manual_outbox_flush', handleManualFlush);
    };
  }, [enabled, runDrain]);

  // Background retry timer active ONLY while pending outbox items exist
  useEffect(() => {
    if (!enabled || !hasPending) return;

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      runDrain(false).catch(() => {});
    }, OUTBOX_RETRY_POLL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [enabled, hasPending, runDrain]);
}
