import { useCallback, useEffect, useRef } from 'react';

export function useSystemStreamAutoScroll(depLength: number, isBlocked: boolean) {
  const pendingIdRef = useRef<string | null>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scheduleScrollTo = useCallback((id: string) => {
    pendingIdRef.current = id;
  }, []);

  const registerItemRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) {
      itemRefs.current[id] = el;
    } else {
      delete itemRefs.current[id];
    }
  }, []);

  useEffect(() => {
    const targetId = pendingIdRef.current;
    if (!targetId || isBlocked) return;
    const el = itemRefs.current[targetId];
    if (!el) return;
    pendingIdRef.current = null;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [depLength, isBlocked]);

  return { scheduleScrollTo, registerItemRef };
}
