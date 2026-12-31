import React from 'react';
import { Button } from '@geeksman/core-ui';
import { LeadDetailSubProps, DETAIL_STAGES } from './LeadDetail.types';
import { leadDetailStyles as s } from './LeadDetail.styles';
import { LeadDetailActivitiesSection } from './LeadDetailActivitiesSection';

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
    <div style={s.desktopPage}>
      {/* Header Bar */}
      <div style={s.desktopHeaderBar}>
        <div style={s.headerLeft}>
          <button
            type="button"
            onClick={onNavigateBack}
            style={s.backBtn}
          >
            &larr; Back
          </button>
          <div>
            <div style={s.headerTitleRow}>
              <h1 style={s.headerTitle}>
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
            <div style={s.headerSubtitle}>
              {lead.company ? `Company: ${lead.company}` : ''} {lead.contact_person ? `• Contact: ${lead.contact_person}` : ''}
            </div>
          </div>
        </div>

        <div style={s.headerActions}>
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
      <div style={s.desktopContainer}>
        {/* Visual Stage Stepper Pipeline */}
        <div style={s.stepperCard}>
          <div style={s.stepperTitle}>
            Pipeline Progress
          </div>
          <div style={s.stepperRow}>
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
        <div style={s.contentGrid}>
          {/* Left Column */}
          <div style={s.columnStack}>
            {/* Card: Opportunity & Deal Value */}
            <div style={s.desktopCard}>
              <h2 style={s.sectionHeader}>
                💰 Deal & Opportunity Metrics
              </h2>

              <div style={s.metricsGrid}>
                <div>
                  <span style={s.fieldLabel}>Estimated Value</span>
                  <span style={s.metricValue}>
                    ₹{Number(lead.value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Win Probability</span>
                  <span style={s.metricProbability}>
                    {lead.probability ?? 100}%
                  </span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Priority</span>
                  <span style={s.metricPriority}>
                    {lead.priority || 'MEDIUM'}
                  </span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Expected Close</span>
                  <span style={s.metricDate}>
                    {lead.expected_close_date ? new Date(lead.expected_close_date).toLocaleDateString() : '-'}
                  </span>
                </div>
              </div>

              {lead.description && (
                <div style={s.descriptionWrap}>
                  <span style={s.descriptionLabel}>
                    Requirement Details
                  </span>
                  <div style={s.descriptionBody}>
                    {lead.description}
                  </div>
                </div>
              )}
            </div>

            {/* Card: Contact Details */}
            <div style={s.desktopCard}>
              <h2 style={s.sectionHeader}>
                👤 Contact & Company Info
              </h2>

              <div style={s.twoColGrid}>
                <div>
                  <span style={s.fieldLabel}>Contact Person</span>
                  <span style={s.fieldValueBold}>{lead.contact_person || '-'}</span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Company Name</span>
                  <span style={s.fieldValueBold}>{lead.company || '-'}</span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Phone</span>
                  {lead.phone ? (
                    <a href={`tel:${lead.phone}`} style={s.phoneLink}>
                      📞 {lead.phone}
                    </a>
                  ) : '-'}
                </div>

                <div>
                  <span style={s.fieldLabel}>WhatsApp</span>
                  {lead.whatsapp ? (
                    <a href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" style={s.whatsappLink}>
                      💬 {lead.whatsapp}
                    </a>
                  ) : '-'}
                </div>

                <div style={s.spanTwo}>
                  <span style={s.fieldLabel}>Email Address</span>
                  {lead.email ? (
                    <a href={`mailto:${lead.email}`} style={s.emailLink}>
                      ✉️ {lead.email}
                    </a>
                  ) : '-'}
                </div>

                <div style={s.spanTwo}>
                  <span style={s.fieldLabel}>Location</span>
                  <span style={s.fieldValueText}>
                    {[lead.city, lead.state, lead.pincode, lead.country].filter(Boolean).join(', ') || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Card: Intelligence & Source */}
            <div style={s.desktopCard}>
              <h2 style={s.sectionHeader}>
                🎯 Source & Intelligence
              </h2>

              <div style={s.intelligenceGrid}>
                <div>
                  <span style={s.fieldLabel}>Lead Source</span>
                  <span style={s.metricDate}>{lead.source || '-'}</span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Industry</span>
                  <span style={s.fieldValueText}>{lead.industry || '-'}</span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Business Type</span>
                  <span style={s.fieldValueText}>{lead.business_type || '-'}</span>
                </div>

                <div>
                  <span style={s.fieldLabel}>Product Interest</span>
                  <span style={s.fieldValueText}>{lead.product || '-'}</span>
                </div>
              </div>
            </div>

            {/* Card: Attachments */}
            {Array.isArray(lead.media) && lead.media.length > 0 && (
              <div style={s.card}>
                <h2 style={{ ...s.sectionHeader, marginBottom: '1rem' }}>
                  📎 Attachments & Media ({lead.media.length})
                </h2>
                <div style={s.mediaRow}>
                  {lead.media.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      style={s.mediaThumb}
                    >
                      <img src={url} alt={`Doc ${idx + 1}`} style={s.mediaImg} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Timeline & Tasks */}
          <div style={s.columnStack}>
            {/* Log Communication Form */}
            <div style={s.card}>
              <h3 style={s.cardTitle}>
                💬 Log Communication
              </h3>
              <form onSubmit={onAddLog} style={s.logForm}>
                <div style={s.logTypeRow}>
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
                  style={s.textarea}
                />
                <Button type="submit" variant="secondary" disabled={savingLog || !logMessage.trim()} style={s.logSubmitBtn}>
                  {savingLog ? 'Logging...' : 'Log Activity'}
                </Button>
              </form>
            </div>

            <LeadDetailActivitiesSection
              tasks={tasks}
              logs={logs}
              taskTitle={taskTitle}
              setTaskTitle={setTaskTitle}
              taskDueDate={taskDueDate}
              setTaskDueDate={setTaskDueDate}
              savingTask={savingTask}
              onAddTask={onAddTask}
              onToggleTaskStatus={onToggleTaskStatus}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
