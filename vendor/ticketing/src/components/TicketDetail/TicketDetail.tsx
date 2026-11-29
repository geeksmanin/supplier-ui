import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, useMediaQuery } from '@geeksman/core-ui';
import { ExternalLink } from 'lucide-react';
import { CommentThread } from '@geeksman/comments';
import { ticketingClient } from '../../api/ticketingClient';
import { defaultBrandResolver } from '../../api/contactsAndBrands';
import { fetchQueryTypes } from '../../api/queryTypes';
import { fetchSupportLevels } from '../../api/supportLevels';
import type { Ticket, TicketStatus, BrandOption, QueryType, SupportLevel } from '../../types/ticket';

interface Activity {
  id: string;
  ticket_id: string;
  actor_id: string;
  actor_name: string;
  actor_type: string;
  event_type: string;
  details: string;
  tenant_code: string;
  created_at: string;
}

const parseDetails = (detailsStr: string) => {
  try {
    return JSON.parse(detailsStr);
  } catch (e) {
    return {};
  }
};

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

const TimelineActivityItem: React.FC<{ activity: Activity }> = ({ activity }) => {
  const details = parseDetails(activity.details);
  const date = new Date(activity.created_at).toLocaleString();

  let title = '';
  let color = 'var(--text-secondary)';
  let icon = 'ℹ️';
  let badgeBg = 'var(--bg-tertiary)';

  switch (activity.event_type) {
    case 'created':
      title = 'Ticket created';
      icon = '🆕';
      color = '#1d4ed8';
      badgeBg = '#eff6ff';
      break;
    case 'status_changed':
      title = `Status updated to "${(details.new_status || '').replace('_', ' ')}"`;
      icon = '⚙️';
      color = '#15803d';
      badgeBg = '#f0fdf4';
      break;
    case 'transferred':
      title = 'Ticket assigned/transferred';
      icon = '👤';
      color = '#b45309';
      badgeBg = '#fffbeb';
      break;
    default:
      title = 'Activity logged';
  }

  return (
    <div style={{
      display: 'flex',
      gap: '1rem',
      padding: '0.85rem 0',
      borderLeft: '2px solid var(--border-color)',
      paddingLeft: '1.25rem',
      position: 'relative',
      marginLeft: '0.5rem',
    }}>
      <span style={{
        position: 'absolute',
        left: '-11px',
        top: '12px',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: badgeBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.8rem',
        border: '2px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
      }}>
        {icon}
      </span>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: color }}>
            {title}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {date}
          </span>
        </div>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
          By <strong>{activity.actor_name}</strong> ({activity.actor_type.toLowerCase()})
        </span>
        {activity.event_type === 'status_changed' && (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Changed from <strong>{details.old_status}</strong> to <strong>{details.new_status}</strong>
          </span>
        )}
        {activity.event_type === 'transferred' && (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Assigned to: <strong>{details.new_to_name || 'Unassigned'}</strong> {details.new_team_id && `(Team: ${details.new_team_id})`}
          </span>
        )}
        {details.reason && (
          <div style={{
            marginTop: '0.35rem',
            padding: '0.5rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-tertiary)',
            borderLeft: '3px solid var(--border-color)',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
          }}>
            Reason: "{details.reason}"
          </div>
        )}
      </div>
    </div>
  );
};

export const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 992px)');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  // Load Master Data (Brands, Query Types & Support Levels)
  useEffect(() => {
    const loadMaster = async () => {
      try {
        const [brandList, qList, lvls] = await Promise.all([
          defaultBrandResolver.getBrands().catch(() => []),
          fetchQueryTypes().catch(() => []),
          fetchSupportLevels().catch(() => []),
        ]);
        setBrands(brandList);
        setQueryTypes(qList);
        setSupportLevels(lvls);
      } catch (err) {
        console.error('Failed to load master metadata', err);
      }
    };
    loadMaster();
  }, []);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [ticketRes, activitiesRes, brandsRes, queryTypesRes] = await Promise.all([
          ticketingClient.get('/tickets/detail', { params: { id } }),
          ticketingClient.get('/tickets/detail/activities', { params: { id } }),
          defaultBrandResolver.getBrands().catch(() => []),
          fetchQueryTypes().catch(() => []),
        ]);
        setTicket(ticketRes.data?.data || null);
        setActivities(activitiesRes.data?.data || []);
        setBrands(brandsRes || []);
        setQueryTypes(queryTypesRes || []);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || 'Failed to load ticket');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading ticket...</div>;
  }

  if (error || !ticket) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>{error || 'Ticket not found'}</p>
        <Button variant="secondary" onClick={() => navigate('/tickets')}>Back to list</Button>
      </div>
    );
  }

  const leftColumnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  };

  const rightColumnStyle: React.CSSProperties = {
    position: isDesktop ? 'sticky' : 'static',
    top: isDesktop ? '2rem' : 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  };

  const infoCardStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-sm)',
  };

  const descriptionCardStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  };

  const metaLabelStyle: React.CSSProperties = {
    color: 'var(--text-secondary)',
    fontWeight: 500,
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const metaValueStyle: React.CSSProperties = {
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    fontWeight: 650,
    margin: 0,
  };

  // Helper map for brand IDs to Brand Names
  const brandNameMap: Record<string, string> = {};
  brands.forEach((b) => {
    brandNameMap[b.id] = b.name;
    if (b.code) brandNameMap[b.code] = b.name;
  });

  // Resolve Query Type and Subquery names
  const queryType = queryTypes.find((q) => q.id === ticket.query_type_id);
  const subquery = queryType?.subqueries?.find((sq) => sq.id === ticket.subquery_type_id);
  const matchedLevel = supportLevels.find((sl) => sl.code === ticket.level);
  const levelColor = matchedLevel?.color || '#2563eb';

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '1rem 0' }}>
      {/* Back button and title */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Button variant="ghost" onClick={() => navigate('/tickets')} style={{ marginBottom: '0.75rem', paddingLeft: 0, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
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
                    backgroundColor: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                    color: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                    border: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca',
                  }}
                >
                  💳 {(ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? 'Paid' : 'Unpaid'}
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
                  🎯 {ticket.level}{matchedLevel ? ` • ${matchedLevel.name}` : ''}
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

      {/* Grid Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isDesktop ? '1fr 340px' : '1fr',
        gap: '2rem',
        alignItems: 'start'
      }}>
        {/* Left Column (Main description and Comment Thread) */}
        <div style={leftColumnStyle}>
          <div style={descriptionCardStyle}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>Description</h3>
            <p style={{
              margin: 0,
              fontSize: '0.95rem',
              lineHeight: 1.7,
              color: 'var(--text-primary)',
              whiteSpace: 'pre-wrap'
            }}>
              {ticket.description || 'No description provided.'}
            </p>

            {ticket.images && ticket.images.length > 0 && (
              <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                  Attachments ({ticket.images.length})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {ticket.images.map((img, i) => (
                    <a key={i} href={img.url} target="_blank" rel="noreferrer" style={{ transition: 'transform 0.2s' }}>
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
            <div style={descriptionCardStyle}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>Activity History</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {activities.map((act) => (
                  <TimelineActivityItem key={act.id} activity={act} />
                ))}
              </div>
            </div>
          )}
          
          {id && <CommentThread entityName="ticket" entityId={id} title="Ticket History & Discussion" />}
        </div>

        {/* Right Column (Ticket Info Sidebar) */}
        <div style={rightColumnStyle}>
          <div style={infoCardStyle}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Ticket Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={metaLabelStyle}>Ticket ID</div>
                <div style={{ ...metaValueStyle, fontFamily: 'monospace', fontSize: '0.75rem', wordBreak: 'break-all', marginTop: '0.15rem' }}>{ticket.id}</div>
              </div>

              {/* Target Brands / Software Providers */}
              {ticket.brand_ids && ticket.brand_ids.length > 0 && (
                <div>
                  <div style={metaLabelStyle}>Target Brands / Software</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.25rem' }}>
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
                </div>
              )}

              {/* Query Classification */}
              {(ticket.query_type_id || queryType) && (
                <div>
                  <div style={metaLabelStyle}>Query Classification</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#6d28d9', fontWeight: 700, fontSize: '0.875rem' }}>
                      <span>📁</span>
                      <span>{queryType?.name || ticket.query_type_id}</span>
                    </div>
                    {subquery && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '1.25rem' }}>
                        ↳ <strong>{subquery.name}</strong>
                        {subquery.default_priority && (
                          <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem', padding: '1px 5px', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569', textTransform: 'capitalize' }}>
                            {subquery.default_priority} priority
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Caller Contact Person */}
              {(ticket.caller_name || ticket.caller_phone || ticket.caller_email) && (
                <div>
                  <div style={metaLabelStyle}>Caller Contact</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                    {ticket.caller_name || 'Contact'}
                    {ticket.caller_designation && (
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>
                        {' '}({ticket.caller_designation})
                      </span>
                    )}
                  </div>
                  {ticket.caller_phone && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      📞 {ticket.caller_phone}
                    </div>
                  )}
                  {ticket.caller_email && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      ✉️ {ticket.caller_email}
                    </div>
                  )}
                </div>
              )}

              {/* Reference Document */}
              {ticket.reference_id && (
                <div>
                  <div style={metaLabelStyle}>Reference ({ticket.reference_type ? ticket.reference_type.replace('_', ' ') : 'Document'})</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                    {(ticket.reference_type === 'sales_order' || ticket.reference_type === 'order') ? (
                      <a
                        href={`/#/sales-orders/${ticket.reference_id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/sales-orders/${ticket.reference_id}`);
                        }}
                        style={{
                          color: '#2563eb',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                        title="Open Sales Order"
                      >
                        {ticket.reference_id} <ExternalLink size={13} />
                      </a>
                    ) : (ticket.reference_type === 'enquiry' || ticket.reference_type === 'sales_enquiry' || ticket.reference_type === 'quotation' || ticket.reference_type === 'sales_quotation') ? (
                      <a
                        href={`/#/sales-quotations/${ticket.reference_id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/sales-quotations/${ticket.reference_id}`);
                        }}
                        style={{
                          color: '#7c3aed',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                        title="Open Quotation"
                      >
                        {ticket.reference_id} <ExternalLink size={13} />
                      </a>
                    ) : (
                      ticket.reference_id
                    )}
                  </div>
                </div>
              )}

              {ticket.payment_status && (
                <div>
                  <div style={metaLabelStyle}>Payment Status</div>
                  <div style={{ marginTop: '0.25rem' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '100px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                        color: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                        border: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca',
                      }}
                    >
                      💳 {(ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                </div>
              )}

              {ticket.subscription_name && (
                <div>
                  <div style={metaLabelStyle}>Subscription</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{ticket.subscription_name}</div>
                </div>
              )}

              {ticket.owner_name && (
                <div>
                  <div style={metaLabelStyle}>Customer / Organisation</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{ticket.owner_name}</div>
                </div>
              )}

              <div>
                <div style={metaLabelStyle}>Assigned Team</div>
                <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{ticket.assigned_team_name || 'No Team'}</div>
              </div>
              <div>
                <div style={metaLabelStyle}>Assigned To</div>
                <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                  {(ticket.assigned_to as any)?.display_name || ticket.assigned_to?.name || ((ticket.assigned_to as any)?.first_name ? [(ticket.assigned_to as any).first_name, (ticket.assigned_to as any).last_name].filter(Boolean).join(' ') : '') || (ticket.assigned_to as any)?.username || 'Unassigned'}
                </div>
              </div>
              <div>
                <div style={metaLabelStyle}>Raised By</div>
                <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{ticket.created_by?.name || '—'}</div>
              </div>
              {(ticket.caller_name || ticket.caller_phone || ticket.caller_email || ticket.caller_designation) && (
                <div>
                  <div style={metaLabelStyle}>Caller Contact</div>
                  <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                    {ticket.caller_name && <span style={{ fontWeight: 700 }}>{ticket.caller_name}</span>}
                    {ticket.caller_designation && <span style={{ color: '#64748b', marginLeft: '4px' }}>({ticket.caller_designation})</span>}
                    {ticket.caller_phone && <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '2px' }}>📞 {ticket.caller_phone}</div>}
                    {ticket.caller_email && <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '2px' }}>✉️ {ticket.caller_email}</div>}
                  </div>
                </div>
              )}
              <div>
                <div style={metaLabelStyle}>Created On</div>
                <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                  {ticket.created_at ? new Date(ticket.created_at).toLocaleString() : '—'}
                </div>
              </div>
              <div>
                <div style={metaLabelStyle}>Last Updated</div>
                <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                  {ticket.updated_at ? new Date(ticket.updated_at).toLocaleString() : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
