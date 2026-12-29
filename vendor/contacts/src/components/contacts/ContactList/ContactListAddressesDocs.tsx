import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { contactListStyles } from './ContactList.styles';

interface ContactListAddressesDocsProps {
  formData: any;
  setFormData: (data: any) => void;
  isViewOnly: boolean;
  documentTypes: any[];
  triggerCreateMaster: (type: string, label: string, onSuccess: (newId: string) => void, initialName?: string) => void;
  onSelectMasterDocType: (idx: number, newId: string) => void;
  onUploadDocumentFile: (idx: number, file: File) => void;
  resolveDocumentUrl: (doc: any) => string;
}

const renderFileIcon = (fileName: string) => {
  const ext = fileName?.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <text x="6" y="18" fill="currentColor" fontSize="6" fontWeight="bold" fontFamily="sans-serif">PDF</text>
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
};

const downloadFile = (url: string, filename: string) => {
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    window.open(url, '_blank');
  }
};

export const ContactListAddressesDocs: React.FC<ContactListAddressesDocsProps> = ({
  formData,
  setFormData,
  isViewOnly,
  documentTypes,
  triggerCreateMaster,
  onSelectMasterDocType,
  onUploadDocumentFile,
  resolveDocumentUrl,
}) => {
  return (
    <>
      <div style={contactListStyles.majorSection}>
        <div style={contactListStyles.betweenRow}>
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Addresses List</h4>
          {!isViewOnly && (
            <Button
              variant="primary"
              type="button"
              onClick={() => {
                const nextTempId = `addr-${Date.now()}-${(formData.addresses || []).length}`;
                setFormData({
                  ...formData,
                  addresses: [
                    ...(formData.addresses || []),
                    {
                      temp_id: nextTempId,
                      type: 'OFFICE',
                      label: '',
                      attention: '',
                      address_line1: '',
                      address_line2: '',
                      city: '',
                      state: '',
                      postal_code: '',
                      country: '',
                      is_default: false,
                    },
                  ],
                });
              }}
            >
              + Add Address
            </Button>
          )}
        </div>

        {(formData.addresses || []).length === 0 ? (
          <div style={contactListStyles.emptyPlaceholder}>
            No addresses added yet. Click &quot;+ Add Address&quot; to add one.
          </div>
        ) : (
          <div style={contactListStyles.sidebarFormCol}>
            {(formData.addresses || []).map((addr: any, idx: number) => (
              <div
                key={addr.id || addr.temp_id || `addr-${addr.type || 'office'}-${addr.postal_code || addr.address_line1 || idx}`}
                style={contactListStyles.cardItem}
              >
                {!isViewOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.addresses.filter((_: any, i: number) => i !== idx);
                      setFormData({ ...formData, addresses: updated });
                    }}
                    style={contactListStyles.deleteBtnAbsolute}
                  >
                    Delete
                  </button>
                )}

                <div style={contactListStyles.twoColGrid}>
                  <div>
                    <label style={contactListStyles.fieldLabelSmall}>Address Type</label>
                    <Select
                      value={addr.type}
                      onChange={(val) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], type: val as string };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      options={[
                        { value: 'BILLING', label: 'Billing' },
                        { value: 'SHIPPING', label: 'Shipping' },
                        { value: 'OFFICE', label: 'Office' },
                        { value: 'WAREHOUSE', label: 'Warehouse' },
                        { value: 'RETURN', label: 'Return' },
                      ]}
                      disabled={isViewOnly}
                    />
                  </div>
                  <div>
                    <label style={contactListStyles.fieldLabelSmall}>Label / Nickname</label>
                    <Input
                      value={addr.label || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], label: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      placeholder="e.g. Head Office, Branch"
                      disabled={isViewOnly}
                    />
                  </div>
                </div>

                <div style={contactListStyles.twoColGrid}>
                  <div>
                    <label style={contactListStyles.fieldLabelSmall}>Attention / Contact Person</label>
                    <Input
                      value={addr.attention || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], attention: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      placeholder="e.g. John Doe"
                      disabled={isViewOnly}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: isViewOnly ? 'default' : 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={!!addr.is_default}
                        onChange={(e) => {
                          const updated = formData.addresses.map((a: any, i: number) => ({
                            ...a,
                            is_default: i === idx ? e.target.checked : false,
                          }));
                          setFormData({ ...formData, addresses: updated });
                        }}
                        disabled={isViewOnly}
                      />
                      Default Address
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Input
                    placeholder="Address Line 1"
                    value={addr.address_line1 || ''}
                    onChange={(e) => {
                      const updated = [...formData.addresses];
                      updated[idx] = { ...updated[idx], address_line1: e.target.value };
                      setFormData({ ...formData, addresses: updated });
                    }}
                    disabled={isViewOnly}
                  />
                  <Input
                    placeholder="Address Line 2"
                    value={addr.address_line2 || ''}
                    onChange={(e) => {
                      const updated = [...formData.addresses];
                      updated[idx] = { ...updated[idx], address_line2: e.target.value };
                      setFormData({ ...formData, addresses: updated });
                    }}
                    disabled={isViewOnly}
                  />
                  <div style={contactListStyles.twoColGridSmall}>
                    <Input
                      placeholder="City"
                      value={addr.city || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], city: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      disabled={isViewOnly}
                    />
                    <Input
                      placeholder="State / Region"
                      value={addr.state || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], state: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      disabled={isViewOnly}
                    />
                  </div>
                  <div style={contactListStyles.twoColGridSmall}>
                    <Input
                      placeholder="Pincode / Postal Code"
                      value={addr.postal_code || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], postal_code: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      disabled={isViewOnly}
                    />
                    <Input
                      placeholder="Country"
                      value={addr.country || ''}
                      onChange={(e) => {
                        const updated = [...formData.addresses];
                        updated[idx] = { ...updated[idx], country: e.target.value };
                        setFormData({ ...formData, addresses: updated });
                      }}
                      disabled={isViewOnly}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={contactListStyles.majorSection}>
        <div style={contactListStyles.betweenRow}>
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Required &amp; Custom Documents</h4>
          {!isViewOnly && (
            <Button
              variant="primary"
              type="button"
              onClick={() => {
                const nextTempId = `doc-${Date.now()}-${(formData.documents || []).length}`;
                setFormData({
                  ...formData,
                  documents: [
                    ...(formData.documents || []),
                    {
                      temp_id: nextTempId,
                      name: '',
                      document_type: 'OTHER',
                      file_id: '',
                      number: '',
                      notes: '',
                    },
                  ],
                });
              }}
            >
              + Add Document
            </Button>
          )}
        </div>

        {(formData.documents || []).length === 0 ? (
          <div style={contactListStyles.emptyPlaceholder}>
            No documents uploaded yet. Click &quot;+ Add Document&quot; to add one.
          </div>
        ) : (
          <div style={contactListStyles.sidebarFormCol}>
            {(formData.documents || []).map((doc: any, idx: number) => (
              <div
                key={doc.id || doc.temp_id || `doc-${doc.document_type || 'other'}-${doc.number || idx}`}
                style={contactListStyles.cardItem}
              >
                {!isViewOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.documents.filter((_: any, i: number) => i !== idx);
                      setFormData({ ...formData, documents: updated });
                    }}
                    style={contactListStyles.deleteBtnAbsolute}
                  >
                    Delete
                  </button>
                )}

                <div style={contactListStyles.twoColGrid}>
                  <div>
                    <label style={contactListStyles.fieldLabelSmall}>Document Type</label>
                    <Select
                      value={doc.document_type}
                      onChange={(val) => {
                        const updated = [...formData.documents];
                        updated[idx] = { ...updated[idx], document_type: val as string, name: val as string };
                        setFormData({ ...formData, documents: updated });
                      }}
                      options={documentTypes.map((d: any) => ({ value: d.name, label: d.name }))}
                      placeholder="Select Document Type"
                      disabled={isViewOnly}
                      onCreateOption={(search) => {
                        triggerCreateMaster(
                          'document-types',
                          'Document Type',
                          (newId) => onSelectMasterDocType(idx, newId),
                          search
                        );
                      }}
                      createOptionText={(search) => (search ? `Create "${search}"` : 'Create new document type')}
                    />
                  </div>
                  <div>
                    <label style={contactListStyles.fieldLabelSmall}>Document Number</label>
                    <Input
                      value={doc.number || ''}
                      onChange={(e) => {
                        const updated = [...formData.documents];
                        updated[idx] = { ...updated[idx], number: e.target.value };
                        setFormData({ ...formData, documents: updated });
                      }}
                      placeholder="e.g. GSTIN12345, ContractRef"
                      disabled={isViewOnly}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={contactListStyles.fieldLabelSmall}>Notes / Description</label>
                  <Input
                    value={doc.notes || ''}
                    onChange={(e) => {
                      const updated = [...formData.documents];
                      updated[idx] = { ...updated[idx], notes: e.target.value };
                      setFormData({ ...formData, documents: updated });
                    }}
                    placeholder="Add document description or remarks..."
                    disabled={isViewOnly}
                  />
                </div>

                <div>
                  <label style={contactListStyles.fieldLabelSmall}>Attached File</label>
                  {doc.file_id ? (
                    <div style={contactListStyles.docRowCard}>
                      <div style={contactListStyles.docNameWrap}>
                        {renderFileIcon(doc.name || '')}
                        <span style={contactListStyles.docNameText} title={doc.name || doc.file_id}>
                          {doc.name || `File: ${doc.file_id}`}
                        </span>
                      </div>
                      <div style={contactListStyles.docActionsWrap}>
                        <a href={resolveDocumentUrl(doc)} target="_blank" rel="noreferrer" style={contactListStyles.docViewBtn}>
                          View
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadFile(resolveDocumentUrl(doc), doc.name || doc.file_id)}
                          style={contactListStyles.docDownloadBtn}
                        >
                          Download
                        </button>
                        {!isViewOnly && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...formData.documents];
                              updated[idx] = { ...updated[idx], file_id: '', name: '' };
                              setFormData({ ...formData, documents: updated });
                            }}
                            style={contactListStyles.docChangeBtn}
                          >
                            Change
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    !isViewOnly && (
                      <label style={contactListStyles.docUploadLabel}>
                        Upload File
                        <input
                          type="file"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadDocumentFile(idx, file);
                          }}
                        />
                      </label>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
