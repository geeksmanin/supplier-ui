import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { LeadsPipelineSubProps, STAGES, Lead } from './LeadsPipeline.types';

export const LeadsPipelineMobile: React.FC<LeadsPipelineSubProps> = ({
  leads,
  filteredLeads,
  loading,
  searchQuery,
  setSearchQuery,
  selectedStage,
  setSelectedStage,
  onStageChange,
  onNavigateNew,
  onNavigateDetail,
  onNavigateEdit
}) => {
  const currentStageTotal = filteredLeads.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '5rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Mobile Top Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
              Leads Pipeline
            </h1>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
              {filteredLeads.length} lead(s) • ₹{currentStageTotal.toLocaleString('en-IN')}
            </div>
          </div>

          <Button
            onClick={onNavigateNew}
            variant="primary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
          >
            + New Lead
          </Button>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '100%' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads, names, contacts..."
            style={{
              width: '100%',
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.825rem',
              backgroundColor: '#f1f5f9',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* Horizontal Stage Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.4rem',
        overflowX: 'auto',
        padding: '0.6rem 1rem',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <button
          type="button"
          onClick={() => setSelectedStage('ALL')}
          style={{
            padding: '0.3rem 0.7rem',
            borderRadius: '16px',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: selectedStage === 'ALL' ? '1px solid #3b82f6' : '1px solid #e2e8f0',
            backgroundColor: selectedStage === 'ALL' ? '#eff6ff' : '#f8fafc',
            color: selectedStage === 'ALL' ? '#1d4ed8' : '#64748b',
            whiteSpace: 'nowrap'
          }}
        >
          All ({leads.length})
        </button>
        {STAGES.map(stage => {
          const count = leads.filter(l => l.stage === stage.key).length;
          const isSelected = selectedStage === stage.key;
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => setSelectedStage(stage.key)}
              style={{
                padding: '0.3rem 0.7rem',
                borderRadius: '16px',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: isSelected ? `1px solid ${stage.color}` : '1px solid #e2e8f0',
                backgroundColor: isSelected ? stage.bg : '#f8fafc',
                color: isSelected ? stage.color : '#64748b',
                whiteSpace: 'nowrap'
              }}
            >
              {stage.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Lead Cards Stack */}
      <div style={{ padding: '0.875rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1, 2, 3].map((k) => (
              <div key={k} style={{ height: '96px', borderRadius: '12px', backgroundColor: '#f1f5f9' }} />
            ))}
          </div>
        ) : filteredLeads.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94a3b8', padding: '3rem 1rem', fontSize: '0.85rem' }}>
            No leads found matching current filter.
          </div>
        ) : (
          filteredLeads.map(lead => {
            const stageConfig = STAGES.find(s => s.key === lead.stage);

            return (
              <div
                key={lead.id}
                id={`row-${lead.id}`}
                onClick={() => onNavigateDetail(lead.id)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '1rem',
                  boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
              >
                {/* Top Row: Title, Rating, Stage */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a' }}>
                      {lead.title || 'Untitled Deal'}
                    </div>
                    {lead.contact_person && (
                      <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.15rem' }}>
                        👤 {lead.contact_person} {lead.company ? `(${lead.company})` : ''}
                      </div>
                    )}
                  </div>
                  {stageConfig && (
                    <span style={{
                      fontSize: '0.675rem',
                      fontWeight: 750,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      backgroundColor: stageConfig.bg,
                      color: stageConfig.color,
                      border: `1px solid ${stageConfig.border}`,
                      whiteSpace: 'nowrap'
                    }}>
                      {stageConfig.label}
                    </span>
                  )}
                </div>

                {/* Deal Value & Probability */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.35rem', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 850, color: '#0f172a' }}>
                    ₹{Number(lead.value || 0).toLocaleString('en-IN')}
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        onClick={e => e.stopPropagation()}
                        style={{
                          textDecoration: 'none',
                          fontSize: '0.8rem',
                          padding: '0.25rem 0.5rem',
                          backgroundColor: '#eff6ff',
                          color: '#1d4ed8',
                          borderRadius: '6px',
                          fontWeight: 600
                        }}
                      >
                        📞 Call
                      </a>
                    )}
                    {lead.whatsapp && (
                      <a
                        href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{
                          textDecoration: 'none',
                          fontSize: '0.8rem',
                          padding: '0.25rem 0.5rem',
                          backgroundColor: '#ecfdf5',
                          color: '#16a34a',
                          borderRadius: '6px',
                          fontWeight: 600
                        }}
                      >
                        💬 WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {/* Quick Stage Move Dropdown */}
                <div style={{ marginTop: '0.25rem' }} onClick={e => e.stopPropagation()}>
                  <Select
                    value={lead.stage}
                    onChange={val => onStageChange(lead.id, val, undefined as any)}
                    options={STAGES.map(s => ({
                      value: s.key,
                      label: `Stage: ${s.label}`
                    }))}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mobile Floating / Fixed Bottom Bar */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.75rem',
        zIndex: 100,
        boxShadow: '0 -2px 10px rgba(15, 23, 42, 0.06)'
      }}>
        <Button
          onClick={onNavigateNew}
          variant="primary"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          + Create New Lead
        </Button>
      </div>
    </div>
  );
};
