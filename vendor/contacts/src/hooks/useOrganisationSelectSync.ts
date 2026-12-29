import { useEffect, useRef, useCallback } from 'react';

export interface UseOrganisationSelectSyncOptions {
  isTabActive: boolean;
  onOrganisationCreated: (org: any) => void;
}

/**
 * Listens for organisation creation events across BroadcastChannel, localStorage,
 * custom DOM events, and tab/window focus so OrganisationSelect auto-selects newly
 * created records from in-app or external tabs.
 */
export function useOrganisationSelectSync({
  isTabActive,
  onOrganisationCreated,
}: UseOrganisationSelectSyncOptions) {
  const callbackRef = useRef(onOrganisationCreated);
  callbackRef.current = onOrganisationCreated;

  const checkLatestCreatedContact = useCallback(() => {
    try {
      const raw = localStorage.getItem('last_created_contact');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.id) {
        const ageMs = Date.now() - (parsed.timestamp || 0);
        if (ageMs < 5 * 60 * 1000) {
          localStorage.removeItem('last_created_contact');
          callbackRef.current(parsed);
        }
      }
    } catch {
      // ignore parsing error
    }
  }, []);

  const prevTabActiveRef = useRef(isTabActive);
  useEffect(() => {
    const wasInactive = !prevTabActiveRef.current;
    prevTabActiveRef.current = isTabActive;
    if (isTabActive && wasInactive) {
      checkLatestCreatedContact();
    }
  }, [isTabActive, checkLatestCreatedContact]);

  useEffect(() => {
    const handleFocus = () => checkLatestCreatedContact();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [checkLatestCreatedContact]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('contacts_channel');
        channel.onmessage = (event) => {
          if (event.data?.type === 'ORGANISATION_CREATED' && event.data?.data) {
            callbackRef.current(event.data.data);
          }
        };
      } catch {
        channel = null;
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'last_created_contact' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed?.id) callbackRef.current(parsed);
        } catch {
          // ignore parsing error
        }
      }
    };

    const handleCustomEvent = (e: any) => {
      if (e.detail?.id) callbackRef.current(e.detail);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('organisation_created', handleCustomEvent);

    return () => {
      channel?.close();
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('organisation_created', handleCustomEvent);
    };
  }, []);
}
