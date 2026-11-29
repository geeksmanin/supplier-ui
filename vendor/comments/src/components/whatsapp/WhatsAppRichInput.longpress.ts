import React, { useState, useRef, useCallback } from 'react';

export function useRichInputLongPress(
  containerRef: React.RefObject<HTMLDivElement | null>,
  editorRef: React.RefObject<HTMLDivElement | null>
) {
  const [floatingPastePos, setFloatingPastePos] = useState<{ x: number; y: number } | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const touchMovedRef = useRef<boolean>(false);
  const longPressTriggeredRef = useRef<boolean>(false);
  const lastTouchShowTimeRef = useRef<number>(0);

  const showFloatingPasteAt = useCallback((clientX: number, clientY: number) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.toString().length === 0) {
      const targetRect = containerRef.current?.getBoundingClientRect() || editorRef.current?.getBoundingClientRect();
      if (targetRect) {
        const maxLeft = Math.max(8, (targetRect.width || 240) - 88);
        const fallbackX = targetRect.left + Math.min(48, (targetRect.width || 240) / 3);
        const effX = clientX > 0 ? clientX : fallbackX;
        const clampedX = Math.max(8, Math.min(maxLeft, effX - targetRect.left - 28));
        const effY = clientY > 0 ? clientY : targetRect.top;
        setFloatingPastePos({
          x: clampedX,
          y: Math.max(-40, Math.min(-36, effY - targetRect.top - 40))
        });
      }
    }
  }, [containerRef, editorRef]);

  const triggerLongPressPaste = useCallback((clientX: number, clientY: number) => {
    longPressTriggeredRef.current = true;
    showFloatingPasteAt(clientX, clientY);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {}
    }
  }, [showFloatingPasteAt]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if ((e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) return;
    if (e.touches.length !== 1) {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      touchStartPosRef.current = null;
      touchMovedRef.current = true;
      return;
    }
    const touch = e.touches[0];
    touchStartPosRef.current = { x: touch.clientX, y: touch.clientY };
    touchMovedRef.current = false;
    longPressTriggeredRef.current = false;

    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      triggerLongPressPaste(touch.clientX, touch.clientY);
    }, 450);
  }, [triggerLongPressPaste]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartPosRef.current) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartPosRef.current.x;
    const dy = touch.clientY - touchStartPosRef.current.y;
    // Allow 15px touch slop for natural finger tremor before treating as scroll/drag
    if (Math.hypot(dx, dy) > 15) {
      touchMovedRef.current = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    }
  }, []);

  const handleTouchEnd = useCallback((e?: React.TouchEvent) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (e && (e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) return;
    // Reveal the floating Paste pill on a clean tap anywhere in the normal chat box (empty or with existing text)
    if (!touchMovedRef.current && !longPressTriggeredRef.current && touchStartPosRef.current) {
      lastTouchShowTimeRef.current = Date.now();
      showFloatingPasteAt(touchStartPosRef.current.x, touchStartPosRef.current.y);
    }
    touchStartPosRef.current = null;
  }, [showFloatingPasteAt]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) return;
    if (Date.now() - lastTouchShowTimeRef.current < 600) return;
    touchStartPosRef.current = { x: e.clientX, y: e.clientY };
    touchMovedRef.current = false;
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      triggerLongPressPaste(e.clientX, e.clientY);
    }, 450);
  }, [triggerLongPressPaste]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!touchStartPosRef.current || !longPressTimerRef.current) return;
    const dx = e.clientX - touchStartPosRef.current.x;
    const dy = e.clientY - touchStartPosRef.current.y;
    if (Math.hypot(dx, dy) > 15) {
      touchMovedRef.current = true;
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handleMouseUp = useCallback((e?: React.MouseEvent) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (e && (e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) return;
    if (Date.now() - lastTouchShowTimeRef.current < 600) return;
    if (!touchMovedRef.current && !longPressTriggeredRef.current && touchStartPosRef.current) {
      showFloatingPasteAt(touchStartPosRef.current.x, touchStartPosRef.current.y);
    }
    touchStartPosRef.current = null;
  }, [showFloatingPasteAt]);

  // Fallback click handler guarantees pill appearance on mobile browsers where soft-keyboard open shifts touch coords
  const handleClick = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) return;
    if (touchMovedRef.current) {
      touchMovedRef.current = false;
      return;
    }
    showFloatingPasteAt(e.clientX, e.clientY);
  }, [showFloatingPasteAt]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    showFloatingPasteAt(e.clientX, e.clientY);
  }, [showFloatingPasteAt]);

  return {
    floatingPastePos,
    setFloatingPastePos,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleClick,
    handleContextMenu
  };
}
