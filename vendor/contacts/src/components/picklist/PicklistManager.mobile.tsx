import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';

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
}

export const PicklistManagerMobile: React.FC<Props> = ({
  selectedType,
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
  codeExists,
  isValidatingCode,
  hasValidatedCode,
  isViewOnly
  }) => {
  const isOwnerSpecific = selectedType.endpoint.includes('address-types') || selectedType.endpoint.includes('document-types');

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 9999
  };

  const bottomSheetStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85vh',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.1)',
    zIndex: 10000,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    paddingBottom: '2rem',
    animation: 'slideUp 0.3s ease-out'
  };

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

  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>{selectedType.label} (Mobile)</h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>Picklist Master</p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate}>+</Button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map(item => (
            <div key={item.id} style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>{item.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.code} (Order: {item.sort_order})</span>
                  {item.description && <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>{item.description}</p>}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: item.status === 'ACTIVE' ? '#10b981' : '#ef4444' }}>
                  {item.status}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                {handleOpenView && <button onClick={() => handleOpenView(item)} style={{ flex: 1, padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>View</button>}
                <button onClick={() => handleOpenEdit(item)} style={{ flex: 1, padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>Edit</button>
                <button onClick={() => handleDelete(item.id)} style={{ flex: 1, padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, color: '#ef4444', cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>

      {/* Mobile Creation Bottom Sheet */}
      {showModal && (
        <>
          <div style={backdropStyles} onClick={() => setShowModal(false)} />
          <div style={bottomSheetStyles}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>{isViewOnly ? `View ${getSingular(selectedType.label)}` : (selectedItem ? `Edit ${getSingular(selectedType.label)}` : `New ${getSingular(selectedType.label)}`)}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Code</label>
                <Input value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} required disabled={isViewOnly} />
                {isValidatingCode && (
                  <span style={{ display: 'block', color: '#f59e0b', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: 600 }}>
                    ⏳ Checking availability...
                  </span>
                )}
                {!isValidatingCode && hasValidatedCode && codeExists && (
                  <span style={{ display: 'block', color: '#ef4444', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: 600 }}>
                    ❌ This code is already in use
                  </span>
                )}
                {!isValidatingCode && hasValidatedCode && !codeExists && (
                  <span style={{ display: 'block', color: '#10b981', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: 600 }}>
                    ✓ Code is available
                  </span>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Name</label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required disabled={isViewOnly} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  disabled={isViewOnly}
                  style={{
                    width: '100%',
                    padding: '0.625rem 0.875rem',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                    minHeight: '85px',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
               {isOwnerSpecific && (
                 <div>
                   <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Owner Entity</label>
                   <Select
                     value={formData.owner_entity || ''}
                     onChange={(val) => setFormData({ ...formData, owner_entity: val as string })}
                     options={[
                       { value: '', label: 'Global / None' },
                       { value: 'ORGANISATION', label: 'Organisation' },
                       { value: 'CONTACT', label: 'Contact' }
                     ]}
                     placeholder="Select Owner Entity"
                     disabled={isViewOnly}
                   />
                 </div>
               )}
               <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Status</label>
                <Select
                  value={formData.status}
                  onChange={(val) => setFormData({ ...formData, status: val as string })}
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' }
                  ]}
                  placeholder="Select Status"
                  disabled={isViewOnly}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => setShowModal(false)}>{isViewOnly ? 'Close' : 'Cancel'}</Button>
                {!isViewOnly && <Button variant="primary" type="submit" disabled={codeExists}>Save</Button>}
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};
