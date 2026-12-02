import React from 'react';
import { Button } from '@geeksman/core-ui';

interface Lead {
  id: string;
  title: string;
  description: string;
  email: string | null;
  phone: string | null;
  company: { String: string; Valid: boolean } | null;
  stage: string;
  value: number;
  status: string;
}

interface Props {
  leads: Lead[];
  onUpdateStage: (id: string, newStage: string) => void;
  onEditLead: (lead: Lead) => void;
  onConvertLead: (lead: Lead) => void;
}

const STAGES = [
  { id: 'PROSPECTING', label: 'Prospecting', color: '#64748b' },
  { id: 'QUALIFICATION', label: 'Qualification', color: '#3b82f6' },
  { id: 'PROPOSAL', label: 'Proposal Sent', color: '#f59e0b' },
  { id: 'NEGOTIATION', label: 'Negotiation', color: '#8b5cf6' },
  { id: 'CLOSED_WON', label: 'Closed Won', color: '#10b981' },
  { id: 'CLOSED_LOST', label: 'Closed Lost', color: '#ef4444' }
];

export const LeadKanban: React.FC<Props> = ({ leads, onUpdateStage, onEditLead, onConvertLead }) => {
  
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain');
    if (leadId) {
      onUpdateStage(leadId, targetStage);
    }
  };

  return (
    <div style={{
      display: 'flex',
      gap: '1.25rem',
      overflowX: 'auto',
      paddingBottom: '1.5rem',
      fontFamily: 'Inter, system-ui, sans-serif',
      minHeight: '70vh',
      alignItems: 'stretch'
    }}>
      {STAGES.map(stage => {
        const stageLeads = leads.filter(l => l.stage === stage.id);
        const totalValue = stageLeads.reduce((acc, curr) => acc + (curr.value || 0), 0);

        return (
          <div
            key={stage.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage.id)}
            style={{
              flex: '1 0 280px',
              maxWidth: '320px',
              backgroundColor: '#f1f5f9',
              borderRadius: '16px',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              border: '1px solid #e2e8f0'
            }}
          >
            {/* Column Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: stage.color }} />
                  <h4 style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>{stage.label}</h4>
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem', display: 'inline-block', fontWeight: 500 }}>
                  {stageLeads.length} leads
                </span>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#475569', backgroundColor: '#ffffff', padding: '0.15rem 0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                ${totalValue.toLocaleString()}
              </span>
            </div>

            {/* Leads List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, overflowY: 'auto' }}>
              {stageLeads.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #cbd5e1', borderRadius: '12px', minHeight: '100px' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>Drag leads here</span>
                </div>
              ) : (
                stageLeads.map(lead => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      cursor: 'grab',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -1px rgba(0,0,0,0.04)';
                      e.currentTarget.style.borderColor = stage.color;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>{lead.title}</div>
                    {lead.company?.String && (
                      <div style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 600 }}>🏢 {lead.company.String}</div>
                    )}
                    {lead.description && (
                      <div style={{ fontSize: '0.75rem', color: '#64748b', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {lead.description}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0f172a' }}>
                        ${lead.value ? lead.value.toLocaleString() : '0'}
                      </span>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          onClick={() => onEditLead(lead)}
                          style={{
                            border: '1px solid #cbd5e1',
                            background: '#ffffff',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.4rem',
                            color: '#475569'
                          }}
                        >
                          Edit
                        </button>
                        {lead.stage !== 'CLOSED_WON' && lead.stage !== 'CLOSED_LOST' && (
                          <button
                            onClick={() => onConvertLead(lead)}
                            style={{
                              border: 'none',
                              background: '#2563eb',
                              color: '#ffffff',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '0.2rem 0.4rem'
                            }}
                          >
                            Convert
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
