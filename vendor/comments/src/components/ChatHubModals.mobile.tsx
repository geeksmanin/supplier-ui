import React from 'react';
import { Eraser, Trash2, ShieldAlert } from 'lucide-react';
import type { ChatHubModalsProps } from './ChatHubModals';

export const ChatHubModalsMobile: React.FC<ChatHubModalsProps> = ({
  activeChannel,
  showClearConfirmModal,
  setShowClearConfirmModal,
  handleClearChatHistory,
  showDeleteConfirmModal,
  setShowDeleteConfirmModal,
  handleDeleteChatRoom,
  adminActionModal,
  setAdminActionModal,
  handleAdminClearAll,
  handleAdminDeleteAll,
  actionLoading,
  actionNotice,
  activeToast,
  setActiveToast
}) => {
  const sheetBackdropStyle: React.CSSProperties = {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)',
    backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 9999
  };
  const sheetStyle: React.CSSProperties = {
    backgroundColor: 'var(--card-bg, white)', borderRadius: '20px 20px 0 0',
    width: '100%', padding: '0.75rem 1.25rem 1.75rem',
    boxShadow: '0 -10px 30px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', gap: '1rem'
  };
  const handleBar = (
    <div style={{ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1', margin: '0 auto 0.25rem' }} />
  );

  return (
    <>
      {showClearConfirmModal && activeChannel && (
        <div style={sheetBackdropStyle} onClick={() => !actionLoading && setShowClearConfirmModal(false)}>
          <div style={sheetStyle} onClick={(e) => e.stopPropagation()}>
            {handleBar}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning, orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Eraser size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary, black)' }}>Clear Chat History?</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary, gray)' }}>Room: <strong>{activeChannel.name}</strong></p>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              Are you sure you want to clear all message history in this chat? All past messages and attachments will be deleted permanently.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button type="button" disabled={actionLoading} onClick={() => setShowClearConfirmModal(false)} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.9rem', fontWeight: 600 }}>Cancel</button>
              <button type="button" disabled={actionLoading} onClick={handleClearChatHistory} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: 'none', background: 'var(--warning, orange)', color: 'white', fontSize: '0.9rem', fontWeight: 700 }}>{actionLoading ? 'Clearing…' : 'Clear History'}</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirmModal && activeChannel && (
        <div style={sheetBackdropStyle} onClick={() => !actionLoading && setShowDeleteConfirmModal(false)}>
          <div style={sheetStyle} onClick={(e) => e.stopPropagation()}>
            {handleBar}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger, red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary, black)' }}>Delete Chat Room?</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary, gray)' }}>Room: <strong>{activeChannel.name}</strong></p>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              Are you sure you want to delete this chat room entirely? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button type="button" disabled={actionLoading} onClick={() => setShowDeleteConfirmModal(false)} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.9rem', fontWeight: 600 }}>Cancel</button>
              <button type="button" disabled={actionLoading} onClick={handleDeleteChatRoom} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: 'none', background: 'var(--danger, red)', color: 'white', fontSize: '0.9rem', fontWeight: 700 }}>{actionLoading ? 'Deleting…' : 'Delete Room'}</button>
            </div>
          </div>
        </div>
      )}

      {adminActionModal && (
        <div style={sheetBackdropStyle} onClick={() => !actionLoading && setAdminActionModal(null)}>
          <div style={sheetStyle} onClick={(e) => e.stopPropagation()}>
            {handleBar}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: 'var(--danger, red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, color: 'var(--danger, red)' }}>
                  {adminActionModal === 'clear_all' ? 'Clear ALL Messages?' : 'DELETE ALL ROOMS?'}
                </h3>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, gray)', textTransform: 'uppercase' }}>Administrator Warning</span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              {adminActionModal === 'clear_all'
                ? 'This action will wipe every message across ALL staff and group chat rooms.'
                : 'This action will PERMANENTLY ERASE every chat room and all conversation history.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button type="button" disabled={actionLoading} onClick={() => setAdminActionModal(null)} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.9rem', fontWeight: 600 }}>Cancel</button>
              <button type="button" disabled={actionLoading} onClick={adminActionModal === 'clear_all' ? handleAdminClearAll : handleAdminDeleteAll} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: 'none', background: 'var(--danger, red)', color: 'white', fontSize: '0.9rem', fontWeight: 700 }}>
                {actionLoading ? 'Processing…' : (adminActionModal === 'clear_all' ? 'Clear All' : 'Delete All')}
              </button>
            </div>
          </div>
        </div>
      )}

      {actionNotice && (
        <div style={{ position: 'fixed', bottom: '80px', left: '16px', right: '16px', backgroundColor: 'var(--text-primary, black)', color: 'white', padding: '0.75rem 1rem', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)', fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, textAlign: 'center' }}>
          ✓ {actionNotice}
        </div>
      )}

      {activeToast && (
        <div style={{ position: 'fixed', top: '12px', left: '12px', right: '12px', backgroundColor: 'var(--card-bg, white)', border: '1px solid var(--border-color, lightgray)', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.12)', padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 9999 }}>
          <div style={{ fontSize: '1.35rem' }}>💬</div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary, blue)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeToast.senderName}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary, gray)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeToast.content}</div>
          </div>
          <button onClick={() => setActiveToast(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted, gray)', cursor: 'pointer', fontSize: '1.25rem', fontWeight: 700, padding: '0 4px', lineHeight: 1 }}>×</button>
        </div>
      )}
    </>
  );
};
