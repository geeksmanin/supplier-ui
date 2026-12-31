import React from 'react';
import type { TicketActivity } from './useTicketDetail';

const parseDetails = (detailsStr: string) => {
  try {
    return JSON.parse(detailsStr);
  } catch {
    return {};
  }
};

export const TimelineActivityItem: React.FC<{ activity: TicketActivity }> = ({ activity }) => {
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
    <div
      style={{
        display: 'flex',
        gap: '1rem',
        padding: '0.85rem 0',
        borderLeft: '2px solid var(--border-color)',
        paddingLeft: '1.25rem',
        position: 'relative',
        marginLeft: '0.5rem',
      }}
    >
      <span
        style={{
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
        }}
      >
        {icon}
      </span>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color }}>{title}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{date}</span>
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
            Assigned to: <strong>{details.new_to_name || 'Unassigned'}</strong>{' '}
            {details.new_team_id && `(Team: ${details.new_team_id})`}
          </span>
        )}
        {details.reason && (
          <div
            style={{
              marginTop: '0.35rem',
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-tertiary)',
              borderLeft: '3px solid var(--border-color)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            Reason: "{details.reason}"
          </div>
        )}
      </div>
    </div>
  );
};
