import { useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export function useLiveStockBreakdownModal(isOpen: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:livestock-breakdown', isOpen);
  useShortcutAction('modal.livestock_breakdown.close', () => onCloseRef.current(), {
    scope: 'modal:livestock-breakdown',
    defaultShortcut: 'escape',
    label: 'Close Stock Breakdown',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'livestock-breakdown-modal' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'livestock-breakdown-modal') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);
}
