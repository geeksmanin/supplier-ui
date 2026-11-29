import React from 'react';
import { Eraser, Trash2, ShieldAlert } from 'lucide-react';
import { ChatChannel } from './ChatHub.types';

export interface ChatHubModalsProps {
  activeChannel?: ChatChannel;
  showClearConfirmModal: boolean;
  setShowClearConfirmModal: (show: boolean) => void;
  handleClearChatHistory: () => Promise<void>;
  showDeleteConfirmModal: boolean;
  setShowDeleteConfirmModal: (show: boolean) => void;
  handleDeleteChatRoom: () => Promise<void>;
  adminActionModal: 'clear_all' | 'delete_all' | null;
  setAdminActionModal: (action: 'clear_all' | 'delete_all' | null) => void;
  handleAdminClearAll: () => Promise<void>;
  handleAdminDeleteAll: () => Promise<void>;
  actionLoading: boolean;
  actionNotice: string | null;
  activeToast: { senderName: string; content: string } | null;
  setActiveToast: (toast: { senderName: string; content: string } | null) => void;
}

export const ChatHubModals: React.FC<ChatHubModalsProps> = ({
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
  return (
    <>
      {/* Clear Chat History Modal */}
      {showClearConfirmModal && activeChannel && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--card-bg, white)', borderRadius: '14px', width: '100%', maxWidth: '420px', padding: '1.75rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning, orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Eraser size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary, black)' }}>Clear Chat History?</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary, gray)' }}>Room: <strong>{activeChannel.name}</strong></p>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              Are you sure you want to clear all message history in this chat? All past messages and attachments will be deleted permanently.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setShowClearConfirmModal(false)}
                style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleClearChatHistory}
                style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', background: 'var(--warning, orange)', color: 'white', fontSize: '0.85rem', fontWeight: 700, cursor: actionLoading ? 'not-allowed' : 'pointer' }}
              >
                {actionLoading ? 'Clearing…' : 'Yes, Clear History'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Chat Room Modal */}
      {showDeleteConfirmModal && activeChannel && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--card-bg, white)', borderRadius: '14px', width: '100%', maxWidth: '420px', padding: '1.75rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger, red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary, black)' }}>Delete Chat Room?</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary, gray)' }}>Room: <strong>{activeChannel.name}</strong></p>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              Are you sure you want to delete this chat room entirely? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setShowDeleteConfirmModal(false)}
                style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleDeleteChatRoom}
                style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', background: 'var(--danger, red)', color: 'white', fontSize: '0.85rem', fontWeight: 700, cursor: actionLoading ? 'not-allowed' : 'pointer' }}
              >
                {actionLoading ? 'Deleting…' : 'Yes, Delete Room'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Action Modal */}
      {adminActionModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--card-bg, white)', borderRadius: '16px', width: '100%', maxWidth: '440px', padding: '1.75rem', boxShadow: '0 25px 30px -5px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-color, lightgray)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: 'var(--danger, red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: 'var(--danger, red)' }}>
                  {adminActionModal === 'clear_all' ? 'Clear ALL Messages?' : 'DELETE ALL ROOMS?'}
                </h3>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted, gray)', textTransform: 'uppercase' }}>Administrator Warning</span>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary, gray)', lineHeight: 1.5 }}>
              {adminActionModal === 'clear_all'
                ? 'This action will wipe every message across ALL staff and group chat rooms.'
                : 'This action will PERMANENTLY ERASE every chat room and all conversation history.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setAdminActionModal(null)}
                style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-primary, black)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={adminActionModal === 'clear_all' ? handleAdminClearAll : handleAdminDeleteAll}
                style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', background: 'var(--danger, red)', color: 'white', fontSize: '0.85rem', fontWeight: 700, cursor: actionLoading ? 'not-allowed' : 'pointer' }}
              >
                {actionLoading ? 'Processing…' : (adminActionModal === 'clear_all' ? 'Yes, Clear All' : 'Yes, Delete All')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Notification Banner */}
      {actionNotice && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', backgroundColor: 'var(--text-primary, black)', color: 'white', padding: '0.75rem 1.25rem', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)', fontSize: '0.85rem', fontWeight: 600, zIndex: 9999, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>✓ {actionNotice}</span>
        </div>
      )}

      {/* Toast Notification */}
      {activeToast && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', backgroundColor: 'var(--card-bg, white)', border: '1px solid var(--border-color, lightgray)', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 9999, maxWidth: '300px' }}>
          <div style={{ fontSize: '1.5rem' }}>💬</div>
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

