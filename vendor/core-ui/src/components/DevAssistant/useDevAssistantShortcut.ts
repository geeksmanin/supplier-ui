import { useState, useEffect, useCallback, useRef } from 'react';
import { initCrashLogger } from '../../utils/crashLogger';
import { DevAssistantTab } from './DevAssistantModal.types';

export function useDevAssistantShortcut(
  controlledOpen?: boolean,
  controlledClose?: () => void,
  propInitialTab: DevAssistantTab = 'version'
) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [activeInitialTab, setActiveInitialTab] = useState<DevAssistantTab>(propInitialTab);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const lastThreeFingerTapRef = useRef<number>(0);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? Boolean(controlledOpen) : internalOpen;

  const handleClose = useCallback(() => {
    if (controlledClose) {
      controlledClose();
    } else {
      setInternalOpen(false);
    }
  }, [controlledClose]);

  useEffect(() => {
    initCrashLogger();
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isControlled) return;

    const handleToggle = () => setInternalOpen((prev) => !prev);
    const handleOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: DevAssistantTab }>).detail;
      if (detail?.tab) setActiveInitialTab(detail.tab);
      setInternalOpen(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = (e.key || '').toLowerCase();
      const isCtrlShiftG = (e.ctrlKey || e.metaKey) && e.shiftKey && key === 'g';
      const isAltShiftD = e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && key === 'd';

      if (isCtrlShiftG || isAltShiftD) {
        e.preventDefault();
        e.stopPropagation();
        setInternalOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape' && internalOpen) {
        setInternalOpen(false);
      }
    };

    // Mobile-friendly trigger: 3-finger tap anywhere on screen toggles Dev Assistant
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches && e.touches.length === 3) {
        const now = Date.now();
        if (now - lastThreeFingerTapRef.current > 800) {
          lastThreeFingerTapRef.current = now;
          setInternalOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener('toggle-dev-assistant', handleToggle);
    window.addEventListener('open-dev-assistant', handleOpen);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    return () => {
      window.removeEventListener('toggle-dev-assistant', handleToggle);
      window.removeEventListener('open-dev-assistant', handleOpen);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, [isControlled, internalOpen]);

  return { isOpen, isMobile, activeInitialTab, handleClose };
}
