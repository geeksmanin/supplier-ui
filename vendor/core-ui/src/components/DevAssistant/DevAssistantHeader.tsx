import React from 'react';
import { DevAssistantLogo } from './DevAssistantLogo';

interface DevAssistantHeaderProps {
  isFullscreen: boolean;
  onMinimize: () => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
  onDragPointerDown?: (e: React.PointerEvent<HTMLElement>) => void;
  onDragPointerMove?: (e: React.PointerEvent<HTMLElement>) => void;
  onDragPointerUp?: () => void;
}

export const DevAssistantHeader: React.FC<DevAssistantHeaderProps> = ({
  isFullscreen,
  onMinimize,
  onToggleFullscreen,
  onClose,
  onDragPointerDown,
  onDragPointerMove,
  onDragPointerUp,
}) => (
  <div
    className="gdev-header"
    data-testid="dev-assistant-drag-handle"
    style={{ cursor: isFullscreen ? 'default' : 'grab' }}
    onPointerDown={onDragPointerDown}
    onPointerMove={onDragPointerMove}
    onPointerUp={onDragPointerUp}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
      <DevAssistantLogo size={42} animated />
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap' }}>Senior Dev Ajay</h3>
          <span className="gdev-kbd">Ctrl+Shift+G</span>
        </div>
        <p style={{ margin: '1px 0 0', fontSize: '10px', color: '#CBD5E1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {isFullscreen ? 'Full Screen Diagnostics' : 'Drag header to move • Chat or SQL'}
        </p>
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
      <button type="button" className="gdev-header-btn" title="Minimize to Floating Icon" aria-label="Minimize Dev Assistant" data-testid="dev-assistant-minimize" onClick={onMinimize}>
        —
      </button>
      <button type="button" className="gdev-header-btn" title={isFullscreen ? 'Restore Floating Chat' : 'Expand Full Screen'} aria-label={isFullscreen ? 'Restore Floating Chat' : 'Expand Full Screen'} data-testid="dev-assistant-fullscreen" onClick={onToggleFullscreen}>
        {isFullscreen ? '🗗' : '⛶'}
      </button>
      <button type="button" className="gdev-header-btn" title="Close" aria-label="Close Dev Assistant" data-testid="dev-assistant-close" onClick={onClose}>
        ✕
      </button>
    </div>
  </div>
);
