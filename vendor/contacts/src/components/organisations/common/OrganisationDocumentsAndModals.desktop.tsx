import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { ContactsQuickMasterModal } from '../../picklist/ContactsQuickMasterModal';
import { orgFormStyles } from '../OrganisationForm.styles';

interface Props {
  documentAttachments: any[];
  documentTypeOptions: any[];
  masterCreateConfig: any;
  setMasterCreateConfig: (v: any) => void;
  drafts: any;
}

export const OrganisationDocumentsSectionDesktop: React.FC<Props> = ({
  documentAttachments,
  documentTypeOptions,
  drafts,
}) => {
  const {
    draftDocType,
    setDraftDocType,
    setShowAddDocTypeModal,
    draftDocFile,
    handleFileChange,
    draftDocName,
    setDraftDocName,
    draftDocNumber,
    setDraftDocNumber,
    handleAddDocument,
    handleRemoveDocument,
  } = drafts;

  return (
    <div style={orgFormStyles.sectionDiv}>
      <h3 style={orgFormStyles.sectionTitle}>
        Document Attachments (GST Certificate, PAN Card, COI)
      </h3>
      <div style={orgFormStyles.inlineBox}>
        <div style={orgFormStyles.entryBar}>
          <div style={orgFormStyles.fieldCol220}>
            <Select
              placeholder="Document Type"
              options={[...(documentTypeOptions || []), { value: '__ADD_NEW_DOC_TYPE__', label: '➕ Add New Document Type...' }]}
              value={draftDocType}
              onChange={(val) => {
                const selected = Array.isArray(val) ? val[0] : val;
                if (selected === '__ADD_NEW_DOC_TYPE__') setShowAddDocTypeModal(true);
                else setDraftDocType(selected);
              }}
            />
          </div>

          <input
            type="file"
            id="organisation-doc-file-input"
            style={orgFormStyles.hiddenInput}
            onChange={handleFileChange}
            accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
          />

          <button
            type="button"
            onClick={() => document.getElementById('organisation-doc-file-input')?.click()}
            style={orgFormStyles.fileUploadBtn}
          >
            📁 {draftDocFile ? draftDocFile.name : 'Choose File to Upload...'}
          </button>

          <input
            type="text"
            value={draftDocName}
            onChange={e => setDraftDocName(e.target.value)}
            placeholder="Custom Display Name (Optional)"
            style={orgFormStyles.smallInputFlex180}
          />

          <input
            type="text"
            value={draftDocNumber}
            onChange={e => setDraftDocNumber(e.target.value)}
            placeholder="Document No. / Reference"
            style={orgFormStyles.smallInputCol200}
          />

          <button type="button" onClick={handleAddDocument} style={orgFormStyles.primaryBtnAdd}>
            + Attach Document
          </button>
        </div>

        {documentAttachments.length > 0 && (
          <table style={orgFormStyles.table}>
            <thead>
              <tr style={orgFormStyles.tableHeaderRow}>
                <th style={orgFormStyles.th}>Type</th>
                <th style={orgFormStyles.th}>File Name</th>
                <th style={orgFormStyles.th}>Document No.</th>
                <th style={orgFormStyles.th}>File Size</th>
                <th style={orgFormStyles.th}>Uploaded Date</th>
                <th style={orgFormStyles.thRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {documentAttachments.map((doc, idx) => (
                <tr key={doc.id || idx} style={orgFormStyles.tr}>
                  <td style={orgFormStyles.tdBold}>{doc.docType}</td>
                  <td style={orgFormStyles.td}>{doc.name}</td>
                  <td style={orgFormStyles.td}>{doc.number || '—'}</td>
                  <td style={orgFormStyles.td}>
                    <span style={orgFormStyles.badgeTag}>{doc.fileSize || 'N/A'}</span>
                  </td>
                  <td style={orgFormStyles.td}>{doc.uploadedAt}</td>
                  <td style={orgFormStyles.tdRight}>
                    <button type="button" onClick={() => handleRemoveDocument(idx)} style={orgFormStyles.trashBtn}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const OrganisationFormModalsDesktop: React.FC<{
  masterCreateConfig: any;
  setMasterCreateConfig: (v: any) => void;
  drafts: any;
}> = ({ masterCreateConfig, setMasterCreateConfig, drafts }) => {
  const {
    showAddAddrTypeModal,
    setShowAddAddrTypeModal,
    newAddrTypeName,
    setNewAddrTypeName,
    addingAddrType,
    handleCreateAddrType,
    showAddDocTypeModal,
    setShowAddDocTypeModal,
    newDocTypeName,
    setNewDocTypeName,
    addingDocType,
    handleCreateDocType,
    handleMasterCreateSuccess,
  } = drafts;

  return (
    <>
      {showAddAddrTypeModal && (
        <div style={orgFormStyles.modalDarkOverlay}>
          <div style={orgFormStyles.modalCard}>
            <h3 style={orgFormStyles.modalCardTitle}>+ Create Address Type Master</h3>
            <label style={orgFormStyles.modalLabel}>Address Type Name</label>
            <input
              type="text"
              value={newAddrTypeName}
              onChange={e => setNewAddrTypeName(e.target.value)}
              placeholder="e.g. Corporate Office / Fulfillment Center"
              style={orgFormStyles.modalInput}
            />
            <div style={orgFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddAddrTypeModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateAddrType} disabled={addingAddrType || !newAddrTypeName.trim()}>
                {addingAddrType ? 'Saving...' : 'Save & Select'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {showAddDocTypeModal && (
        <div style={orgFormStyles.modalDarkOverlay}>
          <div style={orgFormStyles.modalCard}>
            <h3 style={orgFormStyles.modalCardTitle}>+ Create Document Type Master</h3>
            <label style={orgFormStyles.modalLabel}>Document Type Name</label>
            <input
              type="text"
              value={newDocTypeName}
              onChange={e => setNewDocTypeName(e.target.value)}
              placeholder="e.g. FSSAI License / MSME Udyam Cert"
              style={orgFormStyles.modalInput}
            />
            <div style={orgFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddDocTypeModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateDocType} disabled={addingDocType || !newDocTypeName.trim()}>
                {addingDocType ? 'Saving...' : 'Save & Select'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {masterCreateConfig?.isOpen && (
        <ContactsQuickMasterModal
          isOpen={masterCreateConfig.isOpen}
          onClose={() => setMasterCreateConfig({ ...masterCreateConfig, isOpen: false })}
          title={`New ${masterCreateConfig.label}`}
          endpoint={masterCreateConfig.type.startsWith('/') ? masterCreateConfig.type : `/contacts/${masterCreateConfig.type}`}
          initialName={masterCreateConfig.name || ''}
          masterType={masterCreateConfig.type}
          masterTabUrl={`/#/contacts-masters?tab=${masterCreateConfig.type}`}
          extraPayload={masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types' ? { owner_entity: 'ORGANISATION' } : {}}
          onSuccess={handleMasterCreateSuccess}
        />
      )}
    </>
  );
};
