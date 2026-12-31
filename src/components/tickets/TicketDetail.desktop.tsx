import React from 'react';
import { ShoppingBag, Calendar, Share2 } from 'lucide-react';
import { Ticket } from '../../pages/Tickets';
import { theme } from '../../theme/tokens';

export interface TicketDetailDesktopProps {
  selectedTicket: Ticket;
  setSelectedTicket: (ticket: Ticket | null) => void;
  refreshTickets: () => void;
  getStatusStyle: (status: Ticket['status']) => any;
  getPriorityStyle: (priority: Ticket['priority']) => any;
  formatDate: (dateStr: string) => string;
  setPreviewUrl: (url: string | null) => void;
  setPreviewTitle: (title: string) => void;
  getAbsoluteMediaUrl: (url: string) => string;
  getFileName: (url: string) => string;
  isImageUrl: (url: string) => boolean;
  copied?: boolean;
  onShare?: () => void;
  onResolve?: () => void;
}

export const TicketDetailDesktop: React.FC<TicketDetailDesktopProps> = ({
  selectedTicket,
  getStatusStyle,
  getPriorityStyle,
  formatDate,
  setPreviewUrl,
  setPreviewTitle,
  getAbsoluteMediaUrl,
  getFileName,
  isImageUrl,
  copied = false,
  onShare,
  onResolve,
}) => {

  return (
    <div style={{ padding: '1.5rem', borderBottom: `1px solid ${theme.colors.border}`, flexShrink: 0 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: theme.colors.primary }}>{selectedTicket.ticket_number}</span>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 900, margin: '0.15rem 0 0 0', color: theme.colors.textDark, wordBreak: 'break-word' }}>{selectedTicket.subject}</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
            <button
              onClick={onResolve}
              style={{
                backgroundColor: theme.colors.secondary,
                color: theme.colors.bgCard,
                border: 'none',
                borderRadius: '0.5rem',
                padding: '0.25rem 0.6rem',
                fontSize: '0.7rem',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: 'none',
                marginRight: '0.25rem'
              }}
            >
              Mark as Resolved
            </button>
          )}
          <span style={{
            fontSize: '0.7rem',
            fontWeight: 900,
            padding: '0.25rem 0.6rem',
            borderRadius: '999px',
            ...getStatusStyle(selectedTicket.status)
          }}>{String(selectedTicket.status).toUpperCase()}</span>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: getPriorityStyle(selectedTicket.priority).color }}>
            {String(selectedTicket.priority).toUpperCase()}
          </span>
          <button
            onClick={onShare}
            style={{
              backgroundColor: copied ? theme.colors.secondary : theme.colors.primary,
              color: theme.colors.bgCard,
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.25rem 0.6rem',
              fontSize: '0.7rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: 'none',
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Share2 size={12} />
            {copied ? 'Link Copied!' : 'Share'}
          </button>
        </div>
      </div>
      
      <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: theme.colors.textMuted, lineHeight: 1.5 }}>
        {selectedTicket.description}
      </p>

      {/* Attachments Section */}
      {selectedTicket.images && selectedTicket.images.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: theme.colors.textMuted, textTransform: 'uppercase' }}>Attachments:</span>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {selectedTicket.images.map((img, idx) => {
              const absUrl = getAbsoluteMediaUrl(img.url);
              const fileName = getFileName(img.url);
              const isImg = isImageUrl(img.url);

              if (isImg) {
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setPreviewTitle(`Ticket #${selectedTicket.ticket_number} - ${fileName}`);
                      setPreviewUrl(absUrl);
                    }}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: `1px solid ${theme.colors.border}`,
                      backgroundColor: theme.colors.bgMain,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}
                  >
                    <img
                      src={absUrl}
                      alt={fileName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                        if ((e.target as HTMLElement).parentElement) {
                          (e.target as HTMLElement).parentElement!.innerText = 'Img';
                        }
                      }}
                    />
                  </div>
                );
              }

              return (
                <a
                  key={idx}
                  href={absUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.4rem 0.6rem',
                    borderRadius: '6px',
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: theme.colors.bgMain,
                    color: theme.colors.textMuted,
                    textDecoration: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}
                >
                  <span>📎</span>
                  <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fileName}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', borderTop: `1px dashed ${theme.colors.border}`, paddingTop: '0.75rem' }}>
        {selectedTicket.subscription_name && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: theme.colors.textMuted }}>
            <ShoppingBag size={14} />
            Reference: <strong style={{ color: theme.colors.textDark }}>{selectedTicket.subscription_name}</strong>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: theme.colors.textMuted }}>
          <Calendar size={14} />
          Opened: <strong style={{ color: theme.colors.textDark }}>{formatDate(selectedTicket.created_at)}</strong>
        </div>
      </div>

      {selectedTicket.metadata?.products && selectedTicket.metadata.products.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: theme.colors.textMuted, textTransform: 'uppercase', marginRight: '0.25rem' }}>Products Involved:</span>
          {selectedTicket.metadata.products.map((p, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '0.75rem',
                backgroundColor: theme.colors.bgMain,
                color: theme.colors.textMuted,
                padding: '0.2rem 0.5rem',
                borderRadius: '4px',
                border: `1px solid ${theme.colors.border}`
              }}
            >
              {p.product_name} ({p.sku})
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
