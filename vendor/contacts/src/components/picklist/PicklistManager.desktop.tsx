import React, { useRef, useEffect } from 'react';
import { Button, DataTable, Input, Select, ViewIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import { X, Sparkles, Check, AlertCircle, Loader2 } from 'lucide-react';

interface MasterItem {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
  sort_order: number;
}

interface Props {
  selectedType: { label: string; endpoint: string };
  MASTER_TYPES: Array<{ label: string; endpoint: string }>;
  setSelectedType: (type: { label: string; endpoint: string }) => void;
  data: MasterItem[];
  loading: boolean;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: MasterItem | null;
  formData: any;
  setFormData: (data: any) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (item: MasterItem) => void;
  handleOpenView?: (item: MasterItem) => void;
  handleDelete: (id: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  fetchData: () => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
  isViewOnly?: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  total: number;
}

export const PicklistManagerDesktop: React.FC<Props> = ({
  selectedType,
  MASTER_TYPES,
  setSelectedType,
  data,
  loading,
  showModal,
  setShowModal,
  selectedItem,
  formData,
  setFormData,
  handleOpenCreate,
  handleOpenEdit,
  handleOpenView,
  handleDelete,
  handleSubmit,
  fetchData,
  codeExists,
  isValidatingCode,
  hasValidatedCode,
  isViewOnly = false,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  total
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);

  const getSingular = (label: string) => {
    const trimmed = (label || '').trim();
    if (trimmed.toLowerCase().endsWith('ies')) {
      return trimmed.slice(0, -3) + (trimmed.endsWith('IES') ? 'Y' : 'y');
    }
    if (trimmed.toLowerCase().endsWith('s')) {
      return trimmed.slice(0, -1);
    }
    return trimmed;
  };

  const isIndustry = selectedType.endpoint.includes('industries') || selectedType.label === 'Industries';
  const isOwnerSpecific = selectedType.endpoint.includes('address-types') || selectedType.endpoint.includes('document-types');

  // Auto focus Name input on modal open
  useEffect(() => {
    if (showModal && !isViewOnly) {
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 50);
    }
  }, [showModal, isViewOnly]);

  // Keyboard accessibility: Escape to cancel
  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setShowModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal, setShowModal]);

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_: any, __: any, idx: number) => (
        <span>{(currentPage - 1) * pageSize + idx + 1}</span>
      )
    },
    ...(isIndustry ? [
      { key: 'name', label: 'Name', sortable: true, filterType: 'text' as const },
      { key: 'description', label: 'Description', filterType: 'text' as const },
      { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const }
    ] : [
      { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const },
      { key: 'name', label: 'Name', sortable: true, filterType: 'text' as const },
      { key: 'description', label: 'Description', filterType: 'text' as const }
    ]),
    ...(isOwnerSpecific ? [
      {
        key: 'owner_entity',
        label: 'Owner Entity',
        sortable: true,
        filterType: 'select' as const,
        filterOptions: ['', 'ORGANISATION', 'CONTACT'],
        render: (val: string) => <span>{val || 'GLOBAL'}</span>
      }
    ] : []),
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' }
      ],
      render: (val: string) => (
        <span className={`badge ${val === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
          {val}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      width: '120px',
      render: (_: any, row: MasterItem) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {handleOpenView && (
            <button
              type="button"
              onClick={() => handleOpenView(row)}
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                color: '#64748b',
                padding: '0.35rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.color = '#0f172a';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.color = '#64748b';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              title="View Details"
            >
              <ViewIcon width="14" height="14" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleOpenEdit(row)}
            style={{
              backgroundColor: '#f5f3ff',
              border: '1px solid #ddd6fe',
              cursor: 'pointer',
              color: '#7c3aed',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#7c3aed';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#7c3aed';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#f5f3ff';
              e.currentTarget.style.color = '#7c3aed';
              e.currentTarget.style.borderColor = '#ddd6fe';
            }}
            title="Edit"
          >
            <EditIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row.id)}
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              cursor: 'pointer',
              color: '#ef4444',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#ef4444';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#ef4444';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fef2f2';
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.borderColor = '#fecaca';
            }}
            title="Delete"
          >
            <DeleteIcon width="14" height="14" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div style={{ width: '100%', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <DataTable
        columns={columns}
        data={data}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={total}
        loading={loading}
        onRefresh={fetchData}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        actionButton={
          <Button variant="primary" onClick={handleOpenCreate} style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
            + Add {getSingular(selectedType.label)}
          </Button>
        }
      />

      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem',
            animation: 'quick-master-fade-in 0.15s ease',
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(226, 232, 240, 0.8)',
              width: '100%',
              maxWidth: '480px',
              overflow: 'hidden',
              animation: 'quick-master-scale-up 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: '1.15rem 1.35rem',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb',
                  }}
                >
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                    {isViewOnly
                      ? `View ${getSingular(selectedType.label)}`
                      : selectedItem
                      ? `Edit ${getSingular(selectedType.label)}`
                      : `New ${getSingular(selectedType.label)}`}
                  </h3>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
                    {isViewOnly ? `Details for ${selectedType.label}` : `Master configuration option`}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowModal(false)}
                type="button"
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#94a3af',
                  padding: '0.35rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f5f9';
                  e.currentTarget.style.color = '#334155';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#94a3af';
                }}
              >
                <X size={17} />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit}>
              <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* 1. Name Field (Primary, auto-focused) */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={isViewOnly}
                    placeholder={`e.g. ${getSingular(selectedType.label)} name`}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0f172a',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>

                {/* 2. Description Field (Optional) */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Description <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isViewOnly}
                    placeholder="Brief description or purpose..."
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0f172a',
                      resize: 'none',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>

                {/* 3. Owner Entity (if applicable) */}
                {isOwnerSpecific && (
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#334155',
                        marginBottom: '0.35rem',
                      }}
                    >
                      Owner Entity
                    </label>
                    <Select
                      value={formData.owner_entity || ''}
                      onChange={(val) => setFormData({ ...formData, owner_entity: val as string })}
                      options={[
                        { value: '', label: 'Global / None' },
                        { value: 'ORGANISATION', label: 'Organisation' },
                        { value: 'CONTACT', label: 'Contact' },
                      ]}
                      placeholder="Select Owner Entity"
                      disabled={isViewOnly}
                    />
                  </div>
                )}

                {/* 4. Status */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Status
                  </label>
                  <Select
                    value={formData.status}
                    onChange={(val) => setFormData({ ...formData, status: val as string })}
                    options={[
                      { value: 'ACTIVE', label: 'Active' },
                      { value: 'INACTIVE', label: 'Inactive' },
                    ]}
                    placeholder="Select Status"
                    disabled={isViewOnly}
                  />
                </div>

                {/* 5. Code Field (Placed last with Auto-generate code checkbox) */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155' }}>
                      Code {!formData.auto_generate_code && <span style={{ color: '#ef4444' }}>*</span>}
                    </label>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {!formData.auto_generate_code && isValidatingCode && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                          }}
                        >
                          <Loader2 size={11} className="spin" /> Checking...
                        </span>
                      )}
                      {!formData.auto_generate_code && hasValidatedCode && !isValidatingCode && (
                        codeExists ? (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: '#ef4444',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                            }}
                          >
                            <AlertCircle size={11} /> Code in use
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: '#16a34a',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                            }}
                          >
                            <Check size={11} /> Available
                          </span>
                        )
                      )}

                      {!selectedItem && !isViewOnly && (
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontSize: '0.72rem',
                            color: '#475569',
                            cursor: 'pointer',
                            userSelect: 'none',
                            fontWeight: 500,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(formData.auto_generate_code)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setFormData({
                                ...formData,
                                auto_generate_code: checked,
                                code: checked ? '' : (formData.code || ''),
                              });
                            }}
                            style={{ cursor: 'pointer', accentColor: '#2563eb' }}
                          />
                          <span>Auto-generate code</span>
                        </label>
                      )}
                    </div>
                  </div>

                  <input
                    type="text"
                    disabled={isViewOnly || Boolean(formData.auto_generate_code)}
                    value={formData.auto_generate_code ? '' : formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder={
                      formData.auto_generate_code
                        ? 'Auto-generated by system on save'
                        : 'e.g. CODE_NAME'
                    }
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: !formData.auto_generate_code && codeExists
                        ? '1.5px solid #ef4444'
                        : '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: formData.auto_generate_code ? '#94a3b8' : '#0f172a',
                      backgroundColor: formData.auto_generate_code ? '#f8fafc' : '#ffffff',
                      fontFamily: 'monospace',
                      cursor: (isViewOnly || formData.auto_generate_code) ? 'not-allowed' : 'text',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = !formData.auto_generate_code && codeExists ? '#ef4444' : '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = !formData.auto_generate_code && codeExists ? '#ef4444' : '#e2e8f0')}
                  />
                </div>
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: '0.85rem 1.35rem',
                  backgroundColor: '#f8fafc',
                  borderTop: '1px solid #f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#94a3b8' }}>
                  <span style={{ border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.1rem 0.35rem', backgroundColor: '#ffffff', fontFamily: 'monospace' }}>Esc</span>
                  <span>Cancel</span>
                  <span>•</span>
                  <span style={{ border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.1rem 0.35rem', backgroundColor: '#ffffff', fontFamily: 'monospace' }}>↵ Enter</span>
                  <span>Save</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Button variant="danger" onClick={() => setShowModal(false)} type="button">
                    {isViewOnly ? 'Close' : 'Cancel'}
                  </Button>
                  {!isViewOnly && (
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={!formData.name?.trim() || (!formData.auto_generate_code && (codeExists || !formData.code?.trim()))}
                    >
                      Save
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
