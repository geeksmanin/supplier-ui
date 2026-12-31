import React from 'react';
import { UIRegistry, resolveMediaUrl } from '@geeksman/core-ui';
import { Notification } from './types';
import { formatNotificationBody, isImageMedia } from './utils';

interface NotificationDrawerMobileProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  tabLimitExceeded: boolean;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  markNotificationsForEntity?: (entityOrThreadId: string) => Promise<void>;
  onNavigate?: (link: string) => void;
  sseActive: boolean;
  reconnectSSE: () => void;
  pushPermission: 'default' | 'granted' | 'denied';
  requestPushPermission: () => Promise<void>;
  unsubscribePush: () => Promise<void>;
}

export const NotificationDrawerMobile: React.FC<NotificationDrawerMobileProps> = ({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  loading,
  tabLimitExceeded,
  markAsRead,
  markAllAsRead,
  markNotificationsForEntity,
  onNavigate,
  sseActive,
  reconnectSSE,
  pushPermission,
  requestPushPermission,
  unsubscribePush,
}) => {
  if (!isOpen) return null;

  const handleItemClick = (item: Notification) => {
    markAsRead(item.id);

    // Extract conversation/thread ID and clear ALL related notifications for this chat/ticket
    let meta: any = item.metadata;
    if (typeof meta === 'string') {
      try { meta = JSON.parse(meta); } catch {}
    }

    const relatedId =
      meta?.thread_id ||
      meta?.conversation_id ||
      meta?.ticket_id ||
      meta?.entity_id ||
      item.entity_id;

    if (relatedId) {
      if (markNotificationsForEntity) {
        markNotificationsForEntity(String(relatedId));
      }
      window.dispatchEvent(new CustomEvent('samwad_channel_read', { detail: { channelId: String(relatedId) } }));
      window.dispatchEvent(new CustomEvent('entity_notifications_read', { detail: { entityId: String(relatedId) } }));
    } else if (item.link) {
      const match = item.link.match(/\/(?:chat|threads|ticket|tickets)\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        const extracted = match[1];
        if (markNotificationsForEntity) {
          markNotificationsForEntity(extracted);
        }
        window.dispatchEvent(new CustomEvent('samwad_channel_read', { detail: { channelId: extracted } }));
      }
    }

    const navFn = onNavigate || ((path: string) => { window.location.href = path; });
    const handled = UIRegistry.openNotification(item, navFn);
    if (!handled) {
      if (item.link && onNavigate) {
        onNavigate(item.link);
      } else if (item.link) {
        window.location.href = item.link;
      }
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.container}>
        {/* Mobile Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Notifications</h2>
            <p style={styles.subtitle}>{unreadCount} unread alerts</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: sseActive ? '#10b981' : '#f59e0b',
                display: 'inline-block'
              }} />
              <span style={{ fontSize: '11px', color: '#888' }}>
                {sseActive ? 'Live Connected' : 'Disconnected'}
              </span>
              {!sseActive && (
                <button
                  onClick={reconnectSSE}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6366f1',
                    fontSize: '11px',
                    cursor: 'pointer',
                    padding: 0,
                    textDecoration: 'underline'
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          </div>
          <button style={styles.closeButton} onClick={onClose}>
            &times;
          </button>
        </div>

        {/* Push Notification Quick Settings Panel */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: 'rgba(255, 255, 255, 0.01)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '12px', color: '#a1a1aa' }}>
            Push Notifications
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {pushPermission === 'granted' && (
              <>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 500 }}>Active</span>
                <button
                  onClick={unsubscribePush}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    color: '#ef4444',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  Disable
                </button>
              </>
            )}
            {pushPermission === 'default' && (
              <button
                onClick={requestPushPermission}
                style={{
                  background: '#6366f1',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Enable
              </button>
            )}
            {pushPermission === 'denied' && (
              <span
                title="Browser notification permission is blocked. Reset permission in your browser address bar to enable."
                style={{ fontSize: '11px', color: '#ef4444', textDecoration: 'underline dotted', cursor: 'help' }}
              >
                Blocked
              </span>
            )}
          </div>
        </div>

        {/* Tab Ceiling Warning Banner */}
        {tabLimitExceeded && (
          <div style={styles.warningBanner}>
            <div style={styles.warningIcon}>⚠️</div>
            <div>
              <div style={styles.warningTitle}>Real-time updates paused</div>
              <div style={styles.warningText}>
                You have more than 5 tabs open. Close other tabs to resume live sync.
              </div>
            </div>
          </div>
        )}

        {/* Actions Row */}
        {notifications.length > 0 && (
          <div style={styles.actionsRow}>
            <button style={styles.actionButton} onClick={markAllAsRead}>
              Mark all as read
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div style={styles.listContainer}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px' }}>
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{
                    height: '68px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ width: '55%', height: '12px', borderRadius: '6px', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
                  <div style={{ width: '85%', height: '10px', borderRadius: '5px', backgroundColor: 'rgba(255, 255, 255, 0.07)' }} />
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🔔</div>
              <h3>All caught up!</h3>
              <p style={{ color: '#888', marginTop: 4 }}>
                No notifications received yet.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                style={{
                  ...styles.item,
                  backgroundColor: item.is_read ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                }}
                onClick={() => handleItemClick(item)}
              >
                {!item.is_read && <div style={styles.unreadDot} />}
                <div style={styles.itemContent}>
                  <div style={styles.itemTitle}>{item.title}</div>
                  {(() => {
                    let mediaUrl = '';
                    let isImg = false;
                    try {
                      const meta = typeof item.metadata === 'string' ? JSON.parse(item.metadata) : item.metadata;
                      mediaUrl = meta?.image || meta?.media_url || meta?.public_url || (item as any)?.image || (item as any)?.media_url || '';
                      if (mediaUrl) {
                        isImg = Boolean(meta?.image) || isImageMedia(mediaUrl, meta?.media_type);
                      }
                    } catch (e) {}

                    const cleanBody = formatNotificationBody(item.body);

                    if (mediaUrl && isImg) {
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                          <div style={{ ...styles.itemBody, marginTop: 0, flex: 1 }}>{cleanBody}</div>
                          <img
                            src={resolveMediaUrl(mediaUrl)}
                            alt="Notification preview"
                            style={{
                              width: '36px',
                              height: '36px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              flexShrink: 0,
                            }}
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                      );
                    }
                    return <div style={styles.itemBody}>{cleanBody}</div>;
                  })()}
                  <div style={styles.itemTime}>
                    {new Date(item.created_at).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#121214',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: "'Outfit', 'Inter', sans-serif",
  },
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  header: {
    padding: '20px 16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
    background: 'linear-gradient(90deg, #ff7b00, #ffae00)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    margin: '2px 0 0 0',
    fontSize: '12px',
    color: '#888',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: '#e1e1e6',
    fontSize: '32px',
    cursor: 'pointer',
    padding: '0 8px',
    lineHeight: 1,
  },
  warningBanner: {
    backgroundColor: 'rgba(255, 123, 0, 0.1)',
    borderBottom: '1px solid rgba(255, 123, 0, 0.25)',
    padding: '12px 16px',
    display: 'flex',
    gap: '12px',
    fontSize: '12px',
    alignItems: 'center',
  },
  warningIcon: {
    fontSize: '18px',
  },
  warningTitle: {
    fontWeight: 600,
    color: '#ff7b00',
  },
  warningText: {
    color: '#aaa',
  },
  actionsRow: {
    padding: '12px 16px 4px 16px',
    display: 'flex',
  },
  actionButton: {
    background: 'rgba(255, 123, 0, 0.08)',
    border: '1px solid rgba(255, 123, 0, 0.2)',
    borderRadius: '6px',
    color: '#ff7b00',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    padding: '8px 16px',
    width: '100%',
    textAlign: 'center',
  },
  listContainer: {
    flex: 1,
    overflowY: 'auto',
    paddingBottom: '24px',
  },
  loader: {
    padding: '40px',
    textAlign: 'center',
    color: '#888',
  },
  emptyState: {
    padding: '80px 40px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '56px',
    marginBottom: '16px',
  },
  item: {
    padding: '18px 16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    cursor: 'pointer',
    display: 'flex',
    gap: '12px',
    position: 'relative',
  },
  unreadDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#ff7b00',
    position: 'absolute',
    left: '6px',
    top: '25px',
    boxShadow: '0 0 8px #ff7b00',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#f5f5f5',
  },
  itemBody: {
    fontSize: '13px',
    color: '#aaa',
    marginTop: '6px',
    lineHeight: '1.4',
  },
  itemTime: {
    fontSize: '11px',
    color: '#666',
    marginTop: '8px',
  },
};
