import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, DataTable, Input, Select, Loader } from '@geeksman/core-ui';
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

export const LeadsDesktop: React.FC<LeadsProps> = ({
  loading,
  showCreateModal,
  setShowCreateModal,
  searchQuery,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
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
  onRefresh,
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
  const cameraInputRef = React.useRef<HTMLInputElement>(null);
  const galleryInputRef = React.useRef<HTMLInputElement>(null);
  const [showExportModal, setShowExportModal] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<'csv' | 'xlsx'>('xlsx');
  const [exporting, setExporting] = React.useState(false);

  // Helper to determine priority info based on lead value
  const getPriorityInfo = (val: number) => {
    if (val >= 50000) return { label: 'Hot', color: '#ef4444', bg: '#fee2e2', icon: '🔥' };
    if (val >= 10000) return { label: 'Warm', color: '#f59e0b', bg: '#fef3c7', icon: '⚡' };
    return { label: 'Cold', color: '#3b82f6', bg: '#dbeafe', icon: '❄️' };
  };

  // Pre-calculate priority on leads so DataTable local filtering works dynamically
  const leadsWithPriority = React.useMemo(() => {
    return filteredLeads.map(lead => ({
      ...lead,
      priority: getPriorityInfo(lead.value).label
    }));
  }, [filteredLeads]);

  // Export to CSV helper
  const exportToCSV = () => {
    const headers = ['S.No.', 'Lead Title', 'Company', 'Estimated Value', 'Stage', 'Priority', 'Status', 'Email', 'Phone'];
    const rows = leadsWithPriority.map((lead, idx) => [
      idx + 1,
      lead.title,
      lead.company || 'N/A',
      `$${lead.value}`,
      lead.stage,
      lead.priority,
      lead.status,
      lead.email || 'N/A',
      lead.phone || 'N/A'
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CRM_Leads_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    { key: 'title', label: 'Lead Title', sortable: true, filterType: 'text' as const },
    { key: 'company', label: 'Company / Organization', filterType: 'text' as const },
    { key: 'value', label: 'Estimated Value', render: (val: number) => `$${val?.toLocaleString() || '0'}` },
    {
      key: 'priority',
      label: 'Priority',
      filterType: 'select' as const,
      filterOptions: [
        { label: '🔥 Hot', value: 'Hot' },
        { label: '⚡ Warm', value: 'Warm' },
        { label: '❄️ Cold', value: 'Cold' }
      ],
      render: (val: string) => {
        let info = { color: '#3b82f6', bg: '#dbeafe', icon: '❄️' };
        if (val === 'Hot') info = { color: '#ef4444', bg: '#fee2e2', icon: '🔥' };
        else if (val === 'Warm') info = { color: '#f59e0b', bg: '#fef3c7', icon: '⚡' };
        return (
          <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '20px', backgroundColor: info.bg, color: info.color, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>{info.icon}</span> {val}
          </span>
        );
      }
    },
    {
      key: 'stage',
      label: 'Stage',
      filterType: 'select' as const,
      filterOptions: STAGES.map(s => ({ label: s.label, value: s.key })),
      render: (val: string) => {
        const found = STAGES.find(s => s.key === val);
        return (
          <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '6px', backgroundColor: (found?.color || '#3b82f6') + '15', color: found?.color || '#3b82f6', fontWeight: 650 }}>
            {found?.label || val}
          </span>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'ACTIVE', value: 'ACTIVE' },
        { label: 'CONVERTED', value: 'CONVERTED' },
        { label: 'ARCHIVED', value: 'ARCHIVED' }
      ],
      render: (val: string) => (
        <span style={{ fontSize: '0.75rem', color: val === 'ACTIVE' ? '#10b981' : '#64748b', fontWeight: 600 }}>
          {val}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      render: (_v: any, r: Lead) => (
        <Button variant="secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={(e) => {
          e.stopPropagation();
          navigate(`/crm/leads/${r.id}${window.location.search}`);
        }}>
          Open
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: '0.5rem 0', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>

      {loading ? (
        <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <Loader message="Loading Leads list..." size="sm" variant="spinner" />
        </div>
      ) : (
        /* Data Table View */
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1rem', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <DataTable
            columns={columns}
            data={leadsWithPriority}
            loading={loading}
            searchVal={searchQuery}
            setSearchVal={setSearchQuery}
            pageSize={pageSize}
            setPageSize={setPageSize}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalItems={leadsWithPriority.length}
            actionButton={
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Button onClick={() => setShowExportModal(true)} variant="secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                  <Download size={16} />
                  Export
                </Button>
                <Button onClick={() => navigate('/sales-leads/new')} variant="primary">
                  + Create Lead
                </Button>
              </div>
            }
            onRefresh={onRefresh}
            onRowClick={(row) => navigate(`/sales-leads/${row.id}${window.location.search}`)}
          />
        </div>
      )}

      {/* Duplicate Check Warning Confirmation Overlay */}
      {showDuplicateConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(10px)', zIndex: 1100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', width: '480px', padding: '2rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', textAlign: 'center' }}>
            <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1.25rem', fontSize: '2rem' }}>⚠️</div>
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Duplicate Lead Detected</h4>
            <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>{duplicateWarning}</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <Button onClick={() => setShowDuplicateConfirm(false)} variant="secondary" style={{ minWidth: '100px' }}>Cancel</Button>
              <Button onClick={handleBypassDuplicate} variant="primary" style={{ minWidth: '160px', backgroundColor: '#d97706', borderColor: '#d97706' }}>
                {submitting ? 'Saving...' : 'Yes, Bypass & Save'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Export Format Modal */}
      {showExportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', width: '420px', padding: '2rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Export CRM Leads</h3>
            <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.875rem', color: '#64748b' }}>Select your preferred file format. Excel format will embed visiting card image attachments directly in cells.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', border: `1px solid ${exportFormat === 'xlsx' ? '#3b82f6' : '#e2e8f0'}`, borderRadius: '12px', cursor: 'pointer', backgroundColor: exportFormat === 'xlsx' ? '#eff6ff' : '#ffffff', transition: 'all 0.2s' }} onClick={() => setExportFormat('xlsx')}>
                <input type="radio" checked={exportFormat === 'xlsx'} onChange={() => setExportFormat('xlsx')} style={{ cursor: 'pointer' }} />
                <div>
                  <span style={{ display: 'block', fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>Excel Spreadsheet (.xlsx)</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.125rem' }}>Embedded visiting card images and formatting</span>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', border: `1px solid ${exportFormat === 'csv' ? '#3b82f6' : '#e2e8f0'}`, borderRadius: '12px', cursor: 'pointer', backgroundColor: exportFormat === 'csv' ? '#eff6ff' : '#ffffff', transition: 'all 0.2s' }} onClick={() => setExportFormat('csv')}>
                <input type="radio" checked={exportFormat === 'csv'} onChange={() => setExportFormat('csv')} style={{ cursor: 'pointer' }} />
                <div>
                  <span style={{ display: 'block', fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>CSV File (.csv)</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.125rem' }}>Raw text data with clickable image hyperlinks</span>
                </div>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Button onClick={() => setShowExportModal(false)} variant="secondary">Cancel</Button>
              <Button onClick={async () => {
                setExporting(true);
                await handleExportLeads(exportFormat);
                setExporting(false);
                setShowExportModal(false);
              }} variant="primary" disabled={exporting}>
                {exporting ? 'Requesting...' : 'Start Export'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
