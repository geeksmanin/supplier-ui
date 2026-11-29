import React from 'react';
import { Button, DataTable, Select } from '@geeksman/core-ui';
import { LeadsPipelineSubProps, STAGES, Lead } from './LeadsPipeline.types';

export const LeadsPipelineDesktop: React.FC<LeadsPipelineSubProps> = ({
  leads,
  filteredLeads,
  loading,
  viewMode,
  setViewMode,
  searchQuery,
  setSearchQuery,
  selectedStage,
  setSelectedStage,
  onStageChange,
  onNavigateNew,
  onNavigateDetail,
  onNavigateEdit,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize
}) => {
  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_v: any, _r: any, idx: number) => idx + 1
    },
    {
      key: 'title',
      label: 'Lead / Deal Title',
      sortable: true,
      render: (_val: string, row: Lead) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>{row.title || 'Untitled Deal'}</span>
          {row.source && <span style={{ fontSize: '0.725rem', color: '#64748b' }}>Source: {row.source}</span>}
        </div>
      )
    },
    {
      key: 'contact_person',
      label: 'Contact Person',
      render: (val: string, row: Lead) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 600, color: '#334155' }}>{val || '-'}</span>
          {row.company && <span style={{ fontSize: '0.725rem', color: '#64748b' }}>{row.company}</span>}
        </div>
      )
    },
    {
      key: 'phone',
      label: 'Contact Details',
      render: (_val: string, row: Lead) => (
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem' }}>
          {row.phone && <span>📞 {row.phone}</span>}
          {row.email && <span style={{ color: '#64748b' }}>✉️ {row.email}</span>}
        </div>
      )
    },
    {
      key: 'value',
      label: 'Estimated Value',
      sortable: true,
      render: (val: number) => (
        <span style={{ fontWeight: 750, color: '#0f172a' }}>
          ₹{Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    },
    {
      key: 'stage',
      label: 'Pipeline Stage',
      render: (val: string) => {
        const found = STAGES.find(s => s.key === val);
        return (
          <span style={{
            fontSize: '0.725rem',
            padding: '0.2rem 0.5rem',
            borderRadius: '6px',
            backgroundColor: found?.bg || '#f1f5f9',
            color: found?.color || '#475569',
            border: `1px solid ${found?.border || '#e2e8f0'}`,
            fontWeight: 700
          }}>
            {found?.label || val}
          </span>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (val: string) => {
        const colors: Record<string, { bg: string; text: string }> = {
          URGENT: { bg: '#fee2e2', text: '#991b1b' },
          HIGH: { bg: '#ffedd5', text: '#9a3412' },
          MEDIUM: { bg: '#fef3c7', text: '#92400e' },
          LOW: { bg: '#f1f5f9', text: '#475569' }
        };
        const conf = colors[val] || colors.LOW;
        return (
          <span style={{
            fontSize: '0.7rem',
            padding: '0.15rem 0.4rem',
            borderRadius: '4px',
            backgroundColor: conf.bg,
            color: conf.text,
            fontWeight: 700
          }}>
            {val || 'MEDIUM'}
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '140px',
      render: (_v: any, row: Lead) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Button
            variant="secondary"
            onClick={(e: any) => {
              e.stopPropagation();
              onNavigateDetail(row.id);
            }}
            style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
          >
            View
          </Button>
          <Button
            variant="secondary"
            onClick={(e: any) => {
              e.stopPropagation();
              onNavigateEdit(row.id);
            }}
            style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
          >
            Edit
          </Button>
        </div>
      )
    }
  ];

  return (
    <div style={{ padding: '1.25rem 2rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box' }}>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
            Leads & Opportunities
          </h1>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
            Track deals, pipeline values, customer prospects, and conversions
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Search Box */}
          <div style={{ position: 'relative', width: '260px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads, name, contact..."
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.85rem',
                backgroundColor: '#ffffff',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* View Switcher Tabs */}
          <div style={{ display: 'flex', border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff' }}>
            <button
              type="button"
              onClick={() => setViewMode('pipeline')}
              style={{
                border: 'none',
                padding: '0.5rem 0.875rem',
                fontSize: '0.825rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'pipeline' ? '#f1f5f9' : '#ffffff',
                color: viewMode === 'pipeline' ? '#0f172a' : '#64748b',
                transition: 'all 0.15s'
              }}
            >
              📊 Pipeline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              style={{
                border: 'none',
                padding: '0.5rem 0.875rem',
                fontSize: '0.825rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'list' ? '#f1f5f9' : '#ffffff',
                color: viewMode === 'list' ? '#0f172a' : '#64748b',
                borderLeft: '1px solid #e2e8f0',
                transition: 'all 0.15s'
              }}
            >
              📋 Table List
            </button>
          </div>

          {/* Primary Create Button */}
          <Button
            onClick={onNavigateNew}
            variant="primary"
          >
            + Create Lead
          </Button>
        </div>
      </div>

      {/* Stage Filter Chips */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setSelectedStage('ALL')}
          style={{
            padding: '0.35rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: selectedStage === 'ALL' ? '1px solid #3b82f6' : '1px solid #e2e8f0',
            backgroundColor: selectedStage === 'ALL' ? '#eff6ff' : '#ffffff',
            color: selectedStage === 'ALL' ? '#1d4ed8' : '#64748b'
          }}
        >
          All Stages ({leads.length})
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
                padding: '0.35rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: isSelected ? `1px solid ${stage.color}` : '1px solid #e2e8f0',
                backgroundColor: isSelected ? stage.bg : '#ffffff',
                color: isSelected ? stage.color : '#64748b',
                whiteSpace: 'nowrap'
              }}
            >
              {stage.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: '#64748b', padding: '3rem', fontSize: '0.9rem' }}>
          Loading Leads Pipeline...
        </div>
      ) : viewMode === 'pipeline' ? (
        /* ─── Kanban Pipeline View ────────────────────────────────────────── */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', alignItems: 'start', overflowX: 'auto', paddingBottom: '2rem' }}>
          {STAGES.map(stage => {
            const stageLeads = filteredLeads.filter(l => l.stage === stage.key);
            const totalValue = stageLeads.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

            return (
              <div
                key={stage.key}
                style={{
                  backgroundColor: '#f1f5f9',
                  borderRadius: '12px',
                  border: `1px solid ${stage.border}`,
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  minHeight: '400px'
                }}
              >
                {/* Column Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: stage.color }} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b' }}>{stage.label}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', backgroundColor: '#e2e8f0', padding: '0.1rem 0.4rem', borderRadius: '10px' }}>
                      {stageLeads.length}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: stage.color }}>
                    ₹{totalValue.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Cards List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stageLeads.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '90px', border: '2px dashed #cbd5e1', borderRadius: '8px', fontSize: '0.75rem', color: '#94a3b8' }}>
                      No deals in this stage
                    </div>
                  ) : (
                    stageLeads.map(lead => (
                      <div
                        key={lead.id}
                        id={`row-${lead.id}`}
                        onClick={() => onNavigateDetail(lead.id)}
                        style={{
                          backgroundColor: '#ffffff',
                          padding: '1rem',
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                          cursor: 'pointer',
                          transition: 'transform 0.15s, box-shadow 0.15s',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 12px -2px rgba(15, 23, 42, 0.08)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.transform = 'none';
                          e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.04)';
                        }}
                      >
                        {/* Card Top Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 750, color: '#0f172a', lineHeight: 1.3 }}>
                            {lead.title || 'Untitled Deal'}
                          </div>
                          {lead.rating && (
                            <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>
                              {lead.rating === 'HOT' ? '🔥' : lead.rating === 'WARM' ? '⚡' : '❄️'}
                            </span>
                          )}
                        </div>

                        {/* Company & Contact */}
                        <div style={{ fontSize: '0.75rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          {lead.contact_person && <span>👤 {lead.contact_person}</span>}
                          {lead.company && <span>🏢 {lead.company}</span>}
                        </div>

                        {/* Deal Value & Priority */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
                            ₹{Number(lead.value || 0).toLocaleString('en-IN')}
                          </span>
                          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                            {lead.phone && (
                              <a
                                href={`tel:${lead.phone}`}
                                onClick={e => e.stopPropagation()}
                                style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '0.2rem', color: '#3b82f6' }}
                                title={`Call ${lead.phone}`}
                              >
                                📞
                              </a>
                            )}
                            {lead.whatsapp && (
                              <a
                                href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={e => e.stopPropagation()}
                                style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '0.2rem', color: '#22c55e' }}
                                title="WhatsApp"
                              >
                                💬
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Stage Selector */}
                        <div style={{ marginTop: '0.25rem' }} onClick={e => e.stopPropagation()}>
                          <Select
                            value={lead.stage}
                            onChange={val => onStageChange(lead.id, val, undefined as any)}
                            options={STAGES.map(s => ({
                              value: s.key,
                              label: `Move to: ${s.label}`
                            }))}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ─── Table List View ─────────────────────────────────────────────── */
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <DataTable
            data={filteredLeads}
            columns={columns}
            totalItems={filteredLeads.length}
            pageSize={pageSize}
            setPageSize={setPageSize}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onRowClick={row => onNavigateDetail(row.id)}
          />
        </div>
      )}
    </div>
  );
};
