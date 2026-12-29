import React from 'react';
import { DevAssistantLogo } from './DevAssistantLogo';
import { DevAssistantModalContent } from './DevAssistantModalContent';
import { DevAssistantTab } from './DevAssistantModal.types';
import { useDevAssistant } from './useDevAssistant';
import { useDevAssistantDrag } from './useDevAssistantDrag';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialTab: DevAssistantTab;
}

export const DevAssistantModalDesktop: React.FC<Props> = ({ isOpen, onClose, initialTab }) => {
  const state = useDevAssistant(isOpen, initialTab);
  const isFullscreen = state.viewMode === 'fullscreen';
  const drag = useDevAssistantDrag(isFullscreen);

  if (!isOpen) return null;

  if (state.isMinimized) {
    return (
      <div
        data-testid="dev-assistant-floating-bubble"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 100020,
          transform: `translate3d(${drag.position.x}px, ${drag.position.y}px, 0)`,
        }}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label="Open Geeksman Dev Assistant Chat"
          className="gdev-fab-bubble"
          onPointerDown={drag.onPointerDown}
          onPointerMove={drag.onPointerMove}
          onPointerUp={() => {
            const wasDrag = drag.didDragRef.current;
            drag.onPointerUp();
            if (!wasDrag) state.setIsMinimized(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              state.setIsMinimized(false);
            }
          }}
        >
          <DevAssistantLogo size={50} animated />
          {state.crashes.length > 0 && <span className="gdev-fab-badge">{state.crashes.length}</span>}
        </div>
      </div>
    );
  }

  if (isFullscreen) {
    return (
      <div
        data-testid="dev-assistant-modal"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100020,
          backgroundColor: 'rgba(15, 23, 42, 0.62)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Geeksman Dev Assistant"
          className="gdev-chat-pop"
          style={{
            width: '100%',
            height: '100%',
            maxWidth: '1280px',
            maxHeight: '94vh',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <DevAssistantModalContent onClose={onClose} state={state} />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="dev-assistant-modal"
      role="dialog"
      aria-label="Geeksman Dev Assistant"
      className="gdev-chat-pop"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '410px',
        height: '560px',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100vh - 24px)',
        zIndex: 100020,
        transform: `translate3d(${drag.position.x}px, ${drag.position.y}px, 0)`,
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid rgba(15,23,42,0.14)',
        boxShadow: '0 20px 50px rgba(15,23,42,0.32)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <DevAssistantModalContent
        onClose={onClose}
        state={state}
        onDragPointerDown={drag.onPointerDown}
        onDragPointerMove={drag.onPointerMove}
        onDragPointerUp={drag.onPointerUp}
      />
    </div>
  );
};
