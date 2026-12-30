import React, { useState, useRef, useCallback } from 'react';

export interface DragPosition {
  x: number;
  y: number;
}

export function useDevAssistantDrag(disabled: boolean = false) {
  const [position, setPosition] = useState<DragPosition>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const didDragRef = useRef(false);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (disabled) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, input, textarea, a, code')) {
        return;
      }
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragStartRef.current = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        origX: position.x,
        origY: position.y,
      };
      didDragRef.current = false;
      setIsDragging(true);
    },
    [disabled, position.x, position.y]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const start = dragStartRef.current;
      if (!start || disabled) return;

      const dx = e.clientX - start.pointerX;
      const dy = e.clientY - start.pointerY;
      if (Math.hypot(dx, dy) > 5) {
        didDragRef.current = true;
      }

      const maxLeft = typeof window !== 'undefined' ? -(window.innerWidth - 120) : -800;
      const maxUp = typeof window !== 'undefined' ? -(window.innerHeight - 100) : -600;

      const nextX = Math.min(12, Math.max(maxLeft, start.origX + dx));
      const nextY = Math.min(12, Math.max(maxUp, start.origY + dy));
      setPosition({ x: nextX, y: nextY });
    },
    [disabled]
  );

  const onPointerUp = useCallback(() => {
    dragStartRef.current = null;
    setIsDragging(false);
  }, []);

  const resetPosition = useCallback(() => {
    setPosition({ x: 0, y: 0 });
  }, []);

  return {
    position,
    isDragging,
    didDragRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    resetPosition,
  };
}
