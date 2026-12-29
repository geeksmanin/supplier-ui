import React, { useState } from 'react';
import { ConfirmModal } from '../ConfirmModal';
import { DevAssistantChatView } from './DevAssistantChatView';
import { DevAssistantHeader } from './DevAssistantHeader';
import { DEV_ASSISTANT_STYLES } from './DevAssistantModal.styles';
import { DevAssistantTab } from './DevAssistantModal.types';
import { DevAssistantPanels, DevAssistantState } from './DevAssistantPanels';

interface DevAssistantModalContentProps {
  onClose: () => void;
  state: DevAssistantState;
  onDragPointerDown?: (e: React.PointerEvent<HTMLElement>) => void;
  onDragPointerMove?: (e: React.PointerEvent<HTMLElement>) => void;
  onDragPointerUp?: () => void;
}

const TABS: Array<{ id: DevAssistantTab; label: string }> = [
  { id: 'version', label: 'Overview & Version' },
  { id: 'sqlite', label: 'SQLite & DB' },
  { id: 'media', label: 'Cached Media' },
  { id: 'crashes', label: 'Crashes & Errors' },
];

export const DevAssistantModalContent: React.FC<DevAssistantModalContentProps> = ({
  onClose,
  state,
  onDragPointerDown,
  onDragPointerMove,
  onDragPointerUp,
}) => {
  const [fullscreenModeTab, setFullscreenModeTab] = useState<'chat' | 'explorer'>('explorer');
  const {
    viewMode,
    setViewMode,
    setIsMinimized,
    activeTab,
    setActiveTab,
    crashes,
    statusBanner,
    copyDiagnosticsReport,
    isClearMediaConfirmOpen,
    setIsClearMediaConfirmOpen,
    confirmClearAllMedia,
  } = state;

  const isFullscreen = viewMode === 'fullscreen';

  return (
    <>
      <style>{DEV_ASSISTANT_STYLES}</style>
      <DevAssistantHeader
        isFullscreen={isFullscreen}
        onMinimize={() => setIsMinimized(true)}
        onToggleFullscreen={() => setViewMode(isFullscreen ? 'chat' : 'fullscreen')}
        onClose={onClose}
        onDragPointerDown={onDragPointerDown}
        onDragPointerMove={onDragPointerMove}
        onDragPointerUp={onDragPointerUp}
      />

      {isFullscreen && (
        <div className="gdev-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={fullscreenModeTab === 'chat'} className={`gdev-tab ${fullscreenModeTab === 'chat' ? 'active' : ''}`} onClick={() => setFullscreenModeTab('chat')}>
            Chat Assistant
          </button>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={fullscreenModeTab === 'explorer' && activeTab === tab.id}
              data-testid={`dev-assistant-tab-${tab.id}`}
              className={`gdev-tab ${fullscreenModeTab === 'explorer' && activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setFullscreenModeTab('explorer');
                setActiveTab(tab.id);
              }}
            >
              {tab.id === 'crashes' ? `${tab.label} (${crashes.length})` : tab.label}
            </button>
          ))}
        </div>
      )}

      {statusBanner && (
        <div style={{ padding: '6px 14px', background: '#ECFDF5', borderBottom: '1px solid #A7F3D0', color: '#065F46', fontSize: '11px', fontWeight: 600 }}>
          {statusBanner}
        </div>
      )}

      {!isFullscreen || fullscreenModeTab === 'chat' ? (
        <DevAssistantChatView state={state} />
      ) : (
        <>
          <DevAssistantPanels state={state} />
          <div style={{ padding: '8px 14px', background: '#FFFFFF', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: '#64748B' }}>Shortcuts: <code>Ctrl+Shift+G</code> / <code>Alt+Shift+D</code></span>
            <button type="button" className="gdev-btn-sm" onClick={copyDiagnosticsReport}>Copy JSON Report</button>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={isClearMediaConfirmOpen}
        title="Clear Cached Media"
        message="Remove all cached media items from IndexedDB, CacheStorage, and in-memory blob cache?"
        confirmText="Clear Cache"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmClearAllMedia}
        onCancel={() => setIsClearMediaConfirmOpen(false)}
      />
    </>
  );
};
