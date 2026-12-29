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

export const DevAssistantModalMobile: React.FC<Props> = ({ isOpen, onClose, initialTab }) => {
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
          bottom: '76px',
          right: '16px',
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
        >
          <DevAssistantLogo size={48} animated />
          {state.crashes.length > 0 && <span className="gdev-fab-badge">{state.crashes.length}</span>}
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
      style={
        isFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 100020,
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }
          : {
              position: 'fixed',
              bottom: '16px',
              right: '12px',
              width: 'calc(100vw - 24px)',
              height: '74vh',
              zIndex: 100020,
              transform: `translate3d(${drag.position.x}px, ${drag.position.y}px, 0)`,
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid rgba(15,23,42,0.14)',
              boxShadow: '0 16px 40px rgba(15,23,42,0.32)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }
      }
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
