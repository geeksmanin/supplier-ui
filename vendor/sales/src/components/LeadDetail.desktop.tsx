import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import { LeadDetailSubProps, DETAIL_STAGES } from './LeadDetail.types';

export const LeadDetailDesktop: React.FC<LeadDetailSubProps> = ({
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
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '3rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Header Bar */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={onNavigateBack}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.875rem',
              color: '#64748b',
              cursor: 'pointer',
              fontWeight: 500,
              padding: '0.35rem 0.5rem',
              borderRadius: '6px'
            }}
          >
            &larr; Back
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                {lead.title || 'Untitled Lead'}
              </h1>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.15rem 0.5rem',
                borderRadius: '6px',
                backgroundColor: lead.status === 'CONVERTED' ? '#dcfce7' : '#eff6ff',
                color: lead.status === 'CONVERTED' ? '#16a34a' : '#1d4ed8'
              }}>
                {lead.status}
              </span>
              {lead.rating && (
                <span style={{ fontSize: '0.8rem' }}>
                  {lead.rating === 'HOT' ? '🔥 Hot' : lead.rating === 'WARM' ? '⚡ Warm' : '❄️ Cold'}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.2rem' }}>
              {lead.company ? `Company: ${lead.company}` : ''} {lead.contact_person ? `• Contact: ${lead.contact_person}` : ''}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {lead.status !== 'CONVERTED' && (
            <Button onClick={onConvertLead} variant="primary" disabled={converting}>
              {converting ? 'Converting...' : '⭐ Convert to Customer'}
            </Button>
          )}
          <Button onClick={onNavigateEdit} variant="secondary">
            ✏️ Edit Lead
          </Button>
        </div>
      </div>

      {/* Main Container */}
      <div style={{ maxWidth: '1360px', margin: '1.5rem auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Visual Stage Stepper Pipeline */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)'
        }}>
          <div style={{ fontSize: '0.775rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Pipeline Progress
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {DETAIL_STAGES.map((s, idx) => {
              const isCurrent = s.key === lead.stage;
              const isPast = currentStageIdx > idx;

              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onStageChange(s.key)}
                  style={{
                    flex: 1,
                    minWidth: '130px',
                    padding: '0.625rem 0.75rem',
                    borderRadius: '8px',
                    border: isCurrent ? `2px solid ${s.color}` : '1px solid #e2e8f0',
                    backgroundColor: isCurrent ? `${s.color}15` : isPast ? '#f8fafc' : '#ffffff',
                    color: isCurrent ? s.color : isPast ? '#334155' : '#64748b',
                    fontWeight: isCurrent ? 800 : 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.25rem',
                    transition: 'all 0.15s'
                  }}
                >
                  <span>{isPast ? '✓ ' : ''}{s.label}</span>
                  {isCurrent && <span style={{ fontSize: '0.65rem', textTransform: 'uppercase' }}>Current</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Content Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Card: Opportunity & Deal Value */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                💰 Deal & Opportunity Metrics
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Estimated Value</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 850, color: '#0f172a' }}>
                    ₹{Number(lead.value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Win Probability</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16a34a' }}>
                    {lead.probability ?? 100}%
                  </span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Priority</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 750, color: '#0f172a' }}>
                    {lead.priority || 'MEDIUM'}
                  </span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Expected Close</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    {lead.expected_close_date ? new Date(lead.expected_close_date).toLocaleDateString() : '-'}
                  </span>
                </div>
              </div>

              {lead.description && (
                <div style={{ marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                    Requirement Details
                  </span>
                  <div style={{ fontSize: '0.85rem', color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                    {lead.description}
                  </div>
                </div>
              )}
            </div>

            {/* Card: Contact Details */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                👤 Contact & Company Info
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Contact Person</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{lead.contact_person || '-'}</span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Company Name</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{lead.company || '-'}</span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Phone</span>
                  {lead.phone ? (
                    <a href={`tel:${lead.phone}`} style={{ fontSize: '0.875rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>
                      📞 {lead.phone}
                    </a>
                  ) : '-'}
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>WhatsApp</span>
                  {lead.whatsapp ? (
                    <a href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.875rem', color: '#22c55e', textDecoration: 'none', fontWeight: 600 }}>
                      💬 {lead.whatsapp}
                    </a>
                  ) : '-'}
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Email Address</span>
                  {lead.email ? (
                    <a href={`mailto:${lead.email}`} style={{ fontSize: '0.875rem', color: '#3b82f6', textDecoration: 'none' }}>
                      ✉️ {lead.email}
                    </a>
                  ) : '-'}
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Location</span>
                  <span style={{ fontSize: '0.85rem', color: '#334155' }}>
                    {[lead.city, lead.state, lead.pincode, lead.country].filter(Boolean).join(', ') || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Card: Intelligence & Source */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                🎯 Source & Intelligence
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Lead Source</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{lead.source || '-'}</span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Industry</span>
                  <span style={{ fontSize: '0.85rem', color: '#334155' }}>{lead.industry || '-'}</span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Business Type</span>
                  <span style={{ fontSize: '0.85rem', color: '#334155' }}>{lead.business_type || '-'}</span>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.725rem', color: '#64748b', fontWeight: 600 }}>Product Interest</span>
                  <span style={{ fontSize: '0.85rem', color: '#334155' }}>{lead.product || '-'}</span>
                </div>
              </div>
            </div>

            {/* Card: Attachments */}
            {Array.isArray(lead.media) && lead.media.length > 0 && (
              <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
                <h2 style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                  📎 Attachments & Media ({lead.media.length})
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {lead.media.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: '1px solid #e2e8f0',
                        display: 'block'
                      }}
                    >
                      <img src={url} alt={`Doc ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Timeline & Tasks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Log Communication Form */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                💬 Log Communication
              </h3>
              <form onSubmit={onAddLog} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['Call', 'Meeting', 'Email', 'Note'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setLogType(type)}
                      style={{
                        flex: 1,
                        padding: '0.35rem',
                        fontSize: '0.75rem',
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
                    padding: '0.5rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.8rem',
                    fontFamily: 'inherit',
                    outline: 'none',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
                <Button type="submit" variant="secondary" disabled={savingLog || !logMessage.trim()} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                  {savingLog ? 'Logging...' : 'Log Activity'}
                </Button>
              </form>
            </div>

            {/* Follow-up Tasks */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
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
                  <Button type="submit" variant="secondary" disabled={savingTask || !taskTitle.trim()} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                    + Add Task
                  </Button>
                </div>
              </form>

              {/* Tasks List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                {tasks.length === 0 ? (
                  <div style={{ fontSize: '0.775rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    No follow-up tasks registered.
                  </div>
                ) : (
                  tasks.map(t => (
                    <div
                      key={t.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.5rem 0.75rem',
                        borderRadius: '6px',
                        backgroundColor: t.status === 'COMPLETED' ? '#f8fafc' : '#ffffff',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.8rem'
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1 }}>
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
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                          {new Date(t.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Communication Timeline */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                📜 Activity History
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                {logs.length === 0 ? (
                  <div style={{ fontSize: '0.775rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    No activity logs recorded yet.
                  </div>
                ) : (
                  logs.map(l => (
                    <div
                      key={l.id}
                      style={{
                        padding: '0.625rem 0.75rem',
                        borderRadius: '8px',
                        backgroundColor: '#f8fafc',
                        borderLeft: `3px solid ${l.type === 'Call' ? '#3b82f6' : l.type === 'Meeting' ? '#8b5cf6' : l.type === 'Email' ? '#f59e0b' : '#10b981'}`,
                        fontSize: '0.8rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>{l.type}</span>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                          {l.created_at ? new Date(l.created_at).toLocaleString() : ''}
                        </span>
                      </div>
                      <div style={{ color: '#334155', lineHeight: 1.4 }}>{l.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
