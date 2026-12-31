import React from 'react';
import { Layers } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import type { TicketStatus, SubqueryType } from '../../types/ticket';
import type { TicketFormSubProps } from './TicketForm.types';

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: '#64748b', bg: '#f1f5f9' },
  { value: 'normal', label: 'Normal', color: '#2563eb', bg: '#eff6ff' },
  { value: 'high', label: 'High', color: '#d97706', bg: '#fef3c7' },
  { value: 'urgent', label: 'Urgent', color: '#dc2626', bg: '#fee2e2' },
];

const CHANNEL_OPTIONS = [
  { value: '', label: 'General' },
  { value: 'support_chat', label: 'Chat' },
  { value: 'email', label: 'Email' },
  { value: 'phone_call', label: 'Phone' },
  { value: 'in_person', label: 'Onsite' },
];

interface TicketFormMobileDetailsCardProps {
  props: TicketFormSubProps;
  subqueryTypes: SubqueryType[];
  cardStyle: React.CSSProperties;
  sectionTitleStyle: React.CSSProperties;
  labelStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
}

export const TicketFormMobileDetailsCard: React.FC<TicketFormMobileDetailsCardProps> = ({
  props,
  subqueryTypes,
  cardStyle,
  sectionTitleStyle,
  labelStyle,
  inputStyle,
}) => {
  const {
    mode,
    queryTypes,
    queryTypesLoading,
    selectedQueryTypeId,
    handleQueryTypeChange,
    selectedSubqueryTypeId,
    setSelectedSubqueryTypeId,
    priority,
    setPriority,
    supportLevels,
    level,
    setLevel,
    ticketType,
    setTicketType,
    status,
    setStatus,
    title,
    setTitle,
    description,
    setDescription,
    handleDescriptionPaste,
    pastingImage,
  } = props;

  return (
    <div style={cardStyle}>
      <div style={sectionTitleStyle}>
        <Layers size={14} color="#2563eb" />
        2. Issue Details &amp; Classification
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <div>
          <label style={labelStyle}>
            Query Type <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Select
            options={[
              { value: '', label: queryTypesLoading ? 'Loading...' : '-- Select Query Type --' },
              ...queryTypes.map((q) => ({ value: q.id, label: q.name })),
            ]}
            value={selectedQueryTypeId}
            onChange={(val) => handleQueryTypeChange(String(val))}
            disabled={queryTypesLoading}
          />
        </div>

        <div>
          <label style={labelStyle}>Subquery Type</label>
          <Select
            options={[
              { value: '', label: '-- Select Subquery --' },
              ...subqueryTypes.map((sq) => ({ value: sq.id, label: sq.name })),
            ]}
            value={selectedSubqueryTypeId}
            onChange={(val) => setSelectedSubqueryTypeId(String(val))}
            disabled={!selectedQueryTypeId || subqueryTypes.length === 0}
          />
        </div>
      </div>

      <div>
        <label style={labelStyle}>Priority</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
          {PRIORITY_OPTIONS.map((p) => {
            const isSelected = priority === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                style={{
                  padding: '0.3rem 0.2rem',
                  borderRadius: '5px',
                  fontSize: '0.72rem',
                  fontWeight: isSelected ? 700 : 500,
                  backgroundColor: isSelected ? p.bg : '#ffffff',
                  color: isSelected ? p.color : '#475569',
                  border: isSelected ? `1.5px solid ${p.color}` : '1px solid #cbd5e1',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <div>
          <label style={labelStyle}>Support Level</label>
          <Select
            options={[
              { value: '', label: '-- Default Level --' },
              ...supportLevels.map((l) => ({ value: l.code || l.name, label: l.name })),
            ]}
            value={level}
            onChange={(val) => setLevel(String(val))}
          />
        </div>

        <div>
          <label style={labelStyle}>Channel</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
            {CHANNEL_OPTIONS.map((c) => {
              const isSelected = ticketType === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setTicketType(c.value)}
                  style={{
                    padding: '0.45rem 0.2rem',
                    borderRadius: '5px',
                    fontSize: '0.72rem',
                    fontWeight: isSelected ? 700 : 500,
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    color: isSelected ? '#2563eb' : '#475569',
                    border: isSelected ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {mode === 'edit' && (
        <div>
          <label style={labelStyle}>Ticket Status</label>
          <Select
            options={STATUS_OPTIONS}
            value={status}
            onChange={(val) => setStatus(val as TicketStatus)}
          />
        </div>
      )}

      <div>
        <label style={labelStyle}>
          Ticket Title <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. License Activation Issue on POS"
          required
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Detailed Query / Issue Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onPaste={handleDescriptionPaste}
          placeholder="Describe the issue, error codes, steps to reproduce..."
          style={{
            ...inputStyle,
            height: 'auto',
            padding: '0.45rem 0.65rem',
            fontFamily: 'inherit',
            resize: 'vertical',
          }}
        />
        {pastingImage && (
          <span style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600, display: 'block', marginTop: '0.2rem' }}>
            Uploading pasted screenshot...
          </span>
        )}
      </div>
    </div>
  );
};
