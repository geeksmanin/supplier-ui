import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, Loader } from '@geeksman/core-ui';
import { LeadsProps, Lead } from './LeadPipeline';
import { Download } from 'lucide-react';

const STAGES = [
  { key: 'PROSPECTING', label: 'Prospecting', color: '#3b82f6' },
  { key: 'QUALIFICATION', label: 'Qualification', color: '#8b5cf6' },
  { key: 'PROPOSAL', label: 'Proposal', color: '#f59e0b' },
  { key: 'NEGOTIATION', label: 'Negotiation', color: '#ec4899' },
  { key: 'CLOSED_WON', label: 'Closed Won', color: '#10b981' },
  { key: 'CLOSED_LOST', label: 'Closed Lost', color: '#ef4444' },
];

export const LeadsMobile: React.FC<LeadsProps> = ({
  loading,
  showCreateModal,
  setShowCreateModal,
  searchQuery,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  columnFilters,
  setColumnFilters,
  title,
  setTitle,
  description,
  setDescription,
  value,
  setValue,
  email,
  setEmail,
  phone,
  setPhone,
  company,
  setCompany,
  stage,
  setStage,
  organisations,
  selectedOrgId,
  setSelectedOrgId,
  rating,
  setRating,
  probability,
  setProbability,
  contactPerson,
  setContactPerson,
  whatsApp,
  setWhatsApp,
  city,
  setCity,
  state,
  setState,
  country,
  setCountry,
  pincode,
  setPincode,
  utmSource,
  setUTMSource,
  utmMedium,
  setUTMMedium,
  utmCampaign,
  setUTMCampaign,
  ownerId,
  setOwnerId,
  staffList,
  showDuplicateConfirm,
  setShowDuplicateConfirm,
  duplicateWarning,
  handleBypassDuplicate,
  submitting,
  handleCreateLead,
  filteredLeads,
  // New props
  source,
  setSource,
  industry,
  setIndustry,
  businessType,
  setBusinessType,
  product,
  setProduct,
  media,
  setMedia,
  uploadingMedia,
  getMediaUrl,
  handleMediaUpload,
  handleExportLeads,
}) => {
  const navigate = useNavigate();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'xlsx'>('xlsx');
  const [exporting, setExporting] = useState(false);

  // Local Filter States
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Helper to determine priority tag based on lead value
  const getPriorityInfo = (val: number) => {
    if (val >= 50000) return { label: 'Hot', color: '#ef4444', bg: '#fee2e2', icon: '🔥' };
    if (val >= 10000) return { label: 'Warm', color: '#f59e0b', bg: '#fef3c7', icon: '⚡' };
    return { label: 'Cold', color: '#3b82f6', bg: '#dbeafe', icon: '❄️' };
  };

  // Apply filters
  const advancedFilteredLeads = filteredLeads.filter(lead => {
    const priority = getPriorityInfo(lead.value).label;
    
    const stageMatch = !selectedStage || lead.stage === selectedStage;
    const priorityMatch = !selectedPriority || priority === selectedPriority;
    
    return stageMatch && priorityMatch;
  });

  // Export to CSV helper
  const exportToCSV = () => {
    const headers = ['S.No.', 'Lead Title', 'Company', 'Estimated Value', 'Stage', 'Priority', 'Status'];
    const rows = advancedFilteredLeads.map((lead, idx) => [
      idx + 1,
      lead.title,
      lead.company || 'N/A',
      `$${lead.value}`,
      lead.stage,
      getPriorityInfo(lead.value).label,
      lead.status
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CRM_Leads_Mobile_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '5rem', boxSizing: 'border-box', overflowX: 'hidden', width: '100%' }}>
      {/* Header Actions */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <Button onClick={() => navigate('/sales-leads/new')} variant="primary" style={{ flex: 1 }}>
          + Create Lead
        </Button>
        <Button onClick={() => setShowExportModal(true)} variant="secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', width: '45px', padding: 0 }}>
          <Download size={18} />
        </Button>
      </div>

      {/* Search & Collapse Filter Button */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search leads..."
          style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: showFilters ? '#e2e8f0' : '#ffffff', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
        >
          Filters {showFilters ? '▲' : '▼'}
        </button>
      </div>

      {/* Collapsible Mobile Filters Panel */}
      {showFilters && (
        <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Filter by Stage</label>
            <Select
              value={selectedStage}
              onChange={(val) => setSelectedStage(val as string)}
              options={[
                { value: '', label: 'All Stages' },
                ...STAGES.map(s => ({ value: s.key, label: s.label }))
              ]}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Filter by Priority</label>
            <Select
              value={selectedPriority}
              onChange={(val) => setSelectedPriority(val as string)}
              options={[
                { value: '', label: 'All Priorities' },
                { value: 'Hot', label: '🔥 Hot (>= $50k)' },
                { value: 'Warm', label: '⚡ Warm (>= $10k)' },
                { value: 'Cold', label: '❄️ Cold (< $10k)' },
              ]}
            />
          </div>

          <Button
            variant="secondary"
            onClick={() => {
              setSelectedStage('');
              setSelectedPriority('');
              setSearchQuery('');
            }}
            style={{ width: '100%', border: '1px solid #cbd5e1' }}
          >
            Clear All Filters
          </Button>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <Loader message="Loading Leads..." size="sm" variant="spinner" />
        </div>
      ) : (
        /* Data list cards for Mobile View */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {advancedFilteredLeads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8', fontSize: '0.875rem' }}>No matching leads found.</div>
          ) : (
            advancedFilteredLeads.map(lead => {
              const pInfo = getPriorityInfo(lead.value);
              const foundStage = STAGES.find(s => s.key === lead.stage);

              return (
                <div
                  key={lead.id}
                  onClick={() => navigate(`/crm/leads/${lead.id}${window.location.search}`)}
                  style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{lead.title}</div>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '12px', backgroundColor: pInfo.bg, color: pInfo.color, fontWeight: 700 }}>
                      {pInfo.icon} {pInfo.label}
                    </span>
                  </div>

                  {lead.company && <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>{lead.company}</div>}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 650, color: foundStage?.color || '#3b82f6' }}>
                      {foundStage?.label || lead.stage}
                    </span>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
                      ${lead.value?.toLocaleString() || '0'}
                    </strong>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Duplicate Check Warning Confirmation Overlay */}
      {showDuplicateConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(10px)', zIndex: 1100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', width: '100%', maxWidth: '340px', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', textAlign: 'center' }}>
            <div style={{ width: '3.5rem', height: '3.5rem', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1rem', fontSize: '1.75rem' }}>⚠️</div>
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Duplicate Lead Detected</h4>
            <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>{duplicateWarning}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Button onClick={handleBypassDuplicate} variant="primary" style={{ width: '100%', backgroundColor: '#d97706', borderColor: '#d97706', height: '36px', padding: 0 }}>
                {submitting ? 'Saving...' : 'Yes, Bypass & Save'}
              </Button>
              <Button onClick={() => setShowDuplicateConfirm(false)} variant="secondary" style={{ width: '100%', height: '36px', padding: 0 }}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Export Format Modal */}
      {showExportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(6px)', zIndex: 1100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', width: '100%', maxWidth: '320px', padding: '1.5rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Export CRM Leads</h3>
            <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>Select file format for leads report export.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', border: `1px solid ${exportFormat === 'xlsx' ? '#3b82f6' : '#e2e8f0'}`, borderRadius: '10px', cursor: 'pointer', backgroundColor: exportFormat === 'xlsx' ? '#eff6ff' : '#ffffff', fontSize: '0.85rem', fontWeight: 500 }} onClick={() => setExportFormat('xlsx')}>
                <input type="radio" checked={exportFormat === 'xlsx'} onChange={() => setExportFormat('xlsx')} />
                Excel (.xlsx)
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', border: `1px solid ${exportFormat === 'csv' ? '#3b82f6' : '#e2e8f0'}`, borderRadius: '10px', cursor: 'pointer', backgroundColor: exportFormat === 'csv' ? '#eff6ff' : '#ffffff', fontSize: '0.85rem', fontWeight: 500 }} onClick={() => setExportFormat('csv')}>
                <input type="radio" checked={exportFormat === 'csv'} onChange={() => setExportFormat('csv')} />
                CSV (.csv)
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <Button onClick={() => setShowExportModal(false)} variant="secondary" style={{ height: '36px', fontSize: '0.85rem', padding: '0 1rem' }}>Cancel</Button>
              <Button onClick={async () => {
                setExporting(true);
                await handleExportLeads(exportFormat);
                setExporting(false);
                setShowExportModal(false);
              }} variant="primary" disabled={exporting} style={{ height: '36px', fontSize: '0.85rem', padding: '0 1rem' }}>
                {exporting ? 'Requesting...' : 'Export'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
