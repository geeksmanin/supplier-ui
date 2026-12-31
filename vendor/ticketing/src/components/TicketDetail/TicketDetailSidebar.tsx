import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { Ticket, QueryType, SubqueryType } from '../../types/ticket';

interface TicketDetailSidebarProps {
  ticket: Ticket;
  isDesktop: boolean;
  brandNameMap: Record<string, string>;
  queryType?: QueryType;
  subquery?: SubqueryType;
}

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

export const TicketDetailSidebar: React.FC<TicketDetailSidebarProps> = ({
  ticket,
  isDesktop,
  brandNameMap,
  queryType,
  subquery,
}) => {
  const navigate = useNavigate();

  const isPaid =
    ticket.payment_status?.toLowerCase() === 'paid' ||
    ticket.payment_status?.toLowerCase() === 'success';

  const assignedName =
    (ticket.assigned_to as any)?.display_name ||
    ticket.assigned_to?.name ||
    ((ticket.assigned_to as any)?.first_name
      ? [(ticket.assigned_to as any).first_name, (ticket.assigned_to as any).last_name].filter(Boolean).join(' ')
      : '') ||
    (ticket.assigned_to as any)?.username ||
    'Unassigned';

  return (
    <div
      style={{
        position: isDesktop ? 'sticky' : 'static',
        top: isDesktop ? '2rem' : 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h3
          style={{
            margin: '0 0 1.25rem',
            fontSize: '1rem',
            fontWeight: 700,
            fontFamily: 'Outfit, sans-serif',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '0.75rem',
          }}
        >
          Ticket Details
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={metaLabelStyle}>Ticket ID</div>
            <div style={{ ...metaValueStyle, fontFamily: 'monospace', fontSize: '0.75rem', wordBreak: 'break-all', marginTop: '0.15rem' }}>
              {ticket.id}
            </div>
          </div>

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
                      <span
                        style={{
                          marginLeft: '0.4rem',
                          fontSize: '0.7rem',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          backgroundColor: '#f1f5f9',
                          color: '#475569',
                          textTransform: 'capitalize',
                        }}
                      >
                        {subquery.default_priority} priority
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {(ticket.caller_name || ticket.caller_phone || ticket.caller_email || ticket.caller_designation) && (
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

          {ticket.reference_id && (
            <div>
              <div style={metaLabelStyle}>
                Reference ({ticket.reference_type ? ticket.reference_type.replace('_', ' ') : 'Document'})
              </div>
              <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>
                {ticket.reference_type === 'sales_order' || ticket.reference_type === 'order' ? (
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
                      cursor: 'pointer',
                    }}
                    title="Open Sales Order"
                  >
                    {ticket.reference_id} <ExternalLink size={13} />
                  </a>
                ) : ticket.reference_type === 'enquiry' ||
                  ticket.reference_type === 'sales_enquiry' ||
                  ticket.reference_type === 'quotation' ||
                  ticket.reference_type === 'sales_quotation' ? (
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
                      cursor: 'pointer',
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
                    backgroundColor: isPaid ? '#dcfce7' : '#fee2e2',
                    color: isPaid ? '#15803d' : '#b91c1c',
                    border: isPaid ? '1px solid #bbf7d0' : '1px solid #fecaca',
                  }}
                >
                  💳 {isPaid ? 'Paid' : 'Unpaid'}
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
            <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{assignedName}</div>
          </div>
          <div>
            <div style={metaLabelStyle}>Raised By</div>
            <div style={{ ...metaValueStyle, marginTop: '0.15rem' }}>{ticket.created_by?.name || '—'}</div>
          </div>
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
  );
};
