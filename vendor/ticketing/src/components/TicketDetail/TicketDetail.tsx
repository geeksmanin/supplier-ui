import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, useMediaQuery } from '@geeksman/core-ui';
import { CommentThread } from '@geeksman/comments';
import type { TicketStatus } from '../../types/ticket';
import { useTicketDetail } from './useTicketDetail';
import { TimelineActivityItem } from './TicketDetailTimeline';
import { TicketDetailSidebar } from './TicketDetailSidebar';

const statusBadgeStyle = (status: TicketStatus): React.CSSProperties => {
  const colors: Record<TicketStatus, { bg: string; text: string }> = {
    open: { bg: '#eff6ff', text: '#1d4ed8' },
    in_progress: { bg: '#fffbeb', text: '#b45309' },
    resolved: { bg: '#f0fdf4', text: '#15803d' },
    closed: { bg: '#f1f5f9', text: '#475569' },
    archived: { bg: '#f1f5f9', text: '#64748b' },
  };
  const c = colors[status] || colors.open;
  return {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '100px',
    fontSize: '0.8rem',
    fontWeight: 700,
    backgroundColor: c.bg,
    color: c.text,
    textTransform: 'capitalize',
  };
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-lg)',
  padding: '2rem',
  boxShadow: 'var(--shadow-sm)',
};

export const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 992px)');
  const { ticket, activities, brands, queryTypes, supportLevels, loading, error, copied, handleShare } =
    useTicketDetail(id);

  if (loading) {
    return (
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="animate-pulse" style={{ height: '36px', width: '40%', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
        <div className="animate-pulse" style={{ height: '180px', borderRadius: '12px', backgroundColor: '#e2e8f0' }} />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
          {error || 'Ticket not found'}
        </p>
        <Button variant="secondary" onClick={() => navigate('/tickets')}>
          Back to list
        </Button>
      </div>
    );
  }

  const brandNameMap: Record<string, string> = {};
  brands.forEach((b) => {
    brandNameMap[b.id] = b.name;
    if (b.code) brandNameMap[b.code] = b.name;
  });

  const queryType = queryTypes.find((q) => q.id === ticket.query_type_id);
  const subquery = queryType?.subqueries?.find((sq) => sq.id === ticket.subquery_type_id);
  const matchedLevel = supportLevels.find((sl) => sl.code === ticket.level);
  const levelColor = matchedLevel?.color || '#2563eb';
  const isPaid =
    ticket.payment_status?.toLowerCase() === 'paid' ||
    ticket.payment_status?.toLowerCase() === 'success';

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '1rem 0' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Button
          variant="ghost"
          onClick={() => navigate('/tickets')}
          style={{ marginBottom: '0.75rem', paddingLeft: 0, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
        >
          ← Back to Tickets
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, fontFamily: 'Outfit, sans-serif', color: 'var(--text-primary)' }}>
              {ticket.title}
            </h1>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <span style={statusBadgeStyle(ticket.status)}>{ticket.status.replace('_', ' ')}</span>
              {ticket.payment_status && (
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '100px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: isPaid ? '#dcfce7' : '#fee2e2',
                    color: isPaid ? '#15803d' : '#b91c1c',
                    border: isPaid ? '1px solid #bbf7d0' : '1px solid #fecaca',
                  }}
                >
                  💳 {isPaid ? 'Paid' : 'Unpaid'}
                </span>
              )}
              {ticket.level && (
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    backgroundColor: `${levelColor}18`,
                    color: levelColor,
                    border: `1.5px solid ${levelColor}`,
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                  }}
                >
                  🎯 {ticket.level}
                  {matchedLevel ? ` • ${matchedLevel.name}` : ''}
                </span>
              )}
              {(queryType || ticket.query_type_id) && (
                <span
                  style={{
                    padding: '0.2rem 0.55rem',
                    backgroundColor: '#f5f3ff',
                    color: '#6d28d9',
                    border: '1px solid #ddd6fe',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  📁 {queryType?.name || ticket.query_type_id}
                  {subquery && <span style={{ color: '#8b5cf6' }}>› {subquery.name}</span>}
                </span>
              )}
              {ticket.brand_ids && ticket.brand_ids.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {ticket.brand_ids.map((bId) => (
                    <span
                      key={bId}
                      style={{
                        padding: '0.2rem 0.55rem',
                        backgroundColor: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      🏷️ {brandNameMap[bId] || bId}
                    </span>
                  ))}
                </div>
              )}
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Tenant: <strong>{ticket.tenant_code}</strong>
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button variant="secondary" onClick={handleShare} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              {copied ? '✓ Copied' : '🔗 Share'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/tickets/new', { state: { duplicateTicket: ticket } })}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              📄 Duplicate
            </Button>
            <Button onClick={() => navigate(`/tickets/${id}/edit`)}>Edit Ticket</Button>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isDesktop ? '1fr 340px' : '1fr',
          gap: '2rem',
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
              Description
            </h3>
            <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
              {ticket.description || 'No description provided.'}
            </p>

            {ticket.images && ticket.images.length > 0 && (
              <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                  Attachments ({ticket.images.length})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {ticket.images.map((img, i) => (
                    <a key={i} href={img.url} target="_blank" rel="noreferrer">
                      <img
                        src={img.url}
                        alt={`Attachment ${i + 1}`}
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-color)',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {activities.length > 0 && (
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                Activity History
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {activities.map((act) => (
                  <TimelineActivityItem key={act.id} activity={act} />
                ))}
              </div>
            </div>
          )}

          {id && <CommentThread entityName="ticket" entityId={id} title="Ticket History & Discussion" />}
        </div>

        <TicketDetailSidebar
          ticket={ticket}
          isDesktop={isDesktop}
          brandNameMap={brandNameMap}
          queryType={queryType}
          subquery={subquery}
        />
      </div>
    </div>
  );
};
