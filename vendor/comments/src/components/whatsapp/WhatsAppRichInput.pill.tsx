import React, { useRef } from 'react';
import { Clipboard } from 'lucide-react';

interface FloatingPastePillProps {
  pos: { x: number; y: number };
  onPaste: () => void | Promise<void>;
  hint?: string | null;
}

export const FloatingPastePill: React.FC<FloatingPastePillProps> = ({ pos, onPaste, hint }) => {
  const lastTouchPasteRef = useRef<number>(0);
  const isIOS = typeof navigator !== 'undefined' && /iP(hone|ad|od)/i.test(navigator.userAgent);

  return (
    <button
      type="button"
      tabIndex={-1}
      className="wa-floating-paste-pill"
      style={{
        position: 'absolute',
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        backgroundColor: hint ? '#7a271a' : '#1f2c34',
        color: '#ffffff',
        border: hint ? '1px solid rgba(254, 202, 202, 0.45)' : '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '16px',
        padding: '6px 12px',
        minHeight: '32px',
        fontSize: '12px',
        fontWeight: 600,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
        zIndex: 100,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        touchAction: 'manipulation',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        animation: 'waPillPop 0.15s ease forwards'
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
        if (!isIOS) {
          // On Android Chrome & WebView, preventing default keeps focus inside contenteditable so Gboard stays open
          e.preventDefault();
        }
      }}
      onTouchEnd={(e) => {
        e.stopPropagation();
        if (!isIOS) {
          e.preventDefault();
          lastTouchPasteRef.current = Date.now();
          void onPaste();
        }
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (Date.now() - lastTouchPasteRef.current < 600) {
          return;
        }
        void onPaste();
      }}
    >
      <Clipboard size={13} />
      <span>{hint || 'Paste'}</span>
    </button>
  );
};
