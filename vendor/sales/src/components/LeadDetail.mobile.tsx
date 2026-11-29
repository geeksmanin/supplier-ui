import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import { LeadDetailSubProps, DETAIL_STAGES } from './LeadDetail.types';

export const LeadDetailMobile: React.FC<LeadDetailSubProps> = ({
  lead,
  tasks,
  logs,
  logType,
  setLogType,
  logMessage,
  setLogMessage,
  savingLog,
  onAddLog,
  taskTitle,
  setTaskTitle,
  taskDueDate,
  setTaskDueDate,
  savingTask,
  onAddTask,
  onToggleTaskStatus,
  onStageChange,
  converting,
  onConvertLead,
  onNavigateBack,
  onNavigateEdit
}) => {
  const currentStageIdx = DETAIL_STAGES.findIndex(s => s.key === lead.stage);

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Mobile Top Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={onNavigateBack}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              color: '#475569',
              cursor: 'pointer',
              padding: '0.25rem'
            }}
          >
            &larr;
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
              {lead.title || 'Lead Details'}
            </h1>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
              {lead.company || lead.contact_person || 'CRM Lead'}
            </div>
          </div>
        </div>

        <span style={{
          fontSize: '0.7rem',
          fontWeight: 750,
          padding: '0.15rem 0.45rem',
          borderRadius: '4px',
          backgroundColor: lead.status === 'CONVERTED' ? '#dcfce7' : '#eff6ff',
          color: lead.status === 'CONVERTED' ? '#16a34a' : '#1d4ed8'
        }}>
          {lead.status}
        </span>
      </div>

      {/* Stage Stepper Bar */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.6rem 1rem',
        overflowX: 'auto',
        display: 'flex',
        gap: '0.4rem'
      }}>
        {DETAIL_STAGES.map((s, idx) => {
          const isCurrent = s.key === lead.stage;
          const isPast = currentStageIdx > idx;

          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onStageChange(s.key)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '16px',
                border: isCurrent ? `2px solid ${s.color}` : '1px solid #e2e8f0',
                backgroundColor: isCurrent ? `${s.color}15` : isPast ? '#f8fafc' : '#ffffff',
                color: isCurrent ? s.color : isPast ? '#334155' : '#64748b',
                fontWeight: isCurrent ? 800 : 600,
                fontSize: '0.725rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {isPast ? '✓ ' : ''}{s.label}
            </button>
          );
        })}
      </div>

      {/* Main Stack */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Deal Metrics Card */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Estimated Deal Value</span>
            {lead.rating && (
              <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                {lead.rating === 'HOT' ? '🔥 Hot' : lead.rating === 'WARM' ? '⚡ Warm' : '❄️ Cold'}
              </span>
            )}
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 850, color: '#0f172a' }}>
            ₹{Number(lead.value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9', fontSize: '0.8rem' }}>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.7rem', display: 'block' }}>Probability</span>
              <span style={{ fontWeight: 700, color: '#16a34a' }}>{lead.probability ?? 100}%</span>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.7rem', display: 'block' }}>Priority</span>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{lead.priority || 'MEDIUM'}</span>
            </div>
          </div>
        </div>

        {/* Contact Info Card */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h2 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 750, color: '#0f172a' }}>
            👤 Contact Information
          </h2>

          <div style={{ fontSize: '0.825rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <div><strong>Person:</strong> {lead.contact_person || '-'}</div>
            {lead.company && <div><strong>Company:</strong> {lead.company}</div>}
            {lead.email && <div><strong>Email:</strong> {lead.email}</div>}
            {[lead.city, lead.state, lead.country].filter(Boolean).length > 0 && (
              <div><strong>Location:</strong> {[lead.city, lead.state, lead.country].filter(Boolean).join(', ')}</div>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            {lead.phone && (
              <a
                href={`tel:${lead.phone}`}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '0.5rem',
                  backgroundColor: '#eff6ff',
                  color: '#1d4ed8',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
              >
                📞 Call {lead.phone}
              </a>
            )}
            {lead.whatsapp && (
              <a
                href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '0.5rem',
                  backgroundColor: '#ecfdf5',
                  color: '#16a34a',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
              >
                💬 WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Requirements & Notes */}
        {lead.description && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: 750, color: '#0f172a' }}>
              📝 Requirements & Notes
            </h2>
            <div style={{ fontSize: '0.825rem', color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
              {lead.description}
            </div>
          </div>
        )}

        {/* Communication Logger */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 750, color: '#0f172a' }}>
            💬 Log Communication
          </h3>
          <form onSubmit={onAddLog} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {['Call', 'Meeting', 'Email', 'Note'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setLogType(type)}
                  style={{
                    flex: 1,
                    padding: '0.3rem',
                    fontSize: '0.725rem',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: logType === type ? '1px solid #3b82f6' : '1px solid #e2e8f0',
                    backgroundColor: logType === type ? '#eff6ff' : '#ffffff',
                    color: logType === type ? '#1d4ed8' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={logMessage}
              onChange={e => setLogMessage(e.target.value)}
              placeholder={`Log details about this ${logType.toLowerCase()}...`}
              style={{
                width: '100%',
                padding: '0.45rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '0.8rem',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            <Button type="submit" variant="secondary" disabled={savingLog || !logMessage.trim()} style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>
              {savingLog ? 'Logging...' : 'Log Activity'}
            </Button>
          </form>
        </div>

        {/* Tasks List */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 750, color: '#0f172a' }}>
            ✅ Follow-up Tasks ({tasks.filter(t => t.status !== 'COMPLETED').length})
          </h3>

          <form onSubmit={onAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <Input
              value={taskTitle}
              onChange={e => setTaskTitle(e.target.value)}
              placeholder="e.g. Call client regarding proposal"
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Input
                type="date"
                value={taskDueDate}
                onChange={e => setTaskDueDate(e.target.value)}
              />
              <Button type="submit" variant="secondary" disabled={savingTask || !taskTitle.trim()} style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>
                + Add
              </Button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
            {tasks.map(t => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.4rem 0.6rem',
                  borderRadius: '6px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.775rem'
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={t.status === 'COMPLETED'}
                    onChange={() => onToggleTaskStatus(t)}
                  />
                  <span style={{ textDecoration: t.status === 'COMPLETED' ? 'line-through' : 'none', color: t.status === 'COMPLETED' ? '#94a3b8' : '#0f172a' }}>
                    {t.title}
                  </span>
                </label>
                {t.due_date && (
                  <span style={{ fontSize: '0.675rem', color: '#64748b' }}>
                    {new Date(t.due_date).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Activity Logs */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 750, color: '#0f172a' }}>
            📜 Activity History
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto' }}>
            {logs.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>
                No activity logged yet.
              </div>
            ) : (
              logs.map(l => (
                <div key={l.id} style={{ padding: '0.5rem', borderRadius: '6px', backgroundColor: '#f8fafc', borderLeft: '3px solid #3b82f6', fontSize: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '0.15rem' }}>
                    <span>{l.type}</span>
                    <span style={{ fontSize: '0.65rem', color: '#64748b' }}>{l.created_at ? new Date(l.created_at).toLocaleDateString() : ''}</span>
                  </div>
                  <div>{l.message}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.5rem',
        zIndex: 100,
        boxShadow: '0 -2px 10px rgba(15, 23, 42, 0.08)'
      }}>
        {lead.status !== 'CONVERTED' && (
          <Button onClick={onConvertLead} variant="primary" disabled={converting} style={{ flex: 1.2, justifyContent: 'center' }}>
            {converting ? 'Converting...' : '⭐ Convert'}
          </Button>
        )}
        <Button onClick={onNavigateEdit} variant="secondary" style={{ flex: 1, justifyContent: 'center' }}>
          ✏️ Edit Lead
        </Button>
      </div>
    </div>
  );
};
