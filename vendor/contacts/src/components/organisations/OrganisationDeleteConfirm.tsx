import React from 'react';
import { CardDataList } from '@geeksman/core-ui';
import { Trash2, AlertTriangle } from 'lucide-react';

interface Props {
  deleteOrgModal: any;
  setDeleteOrgModal: React.Dispatch<React.SetStateAction<any>>;
  executeDeleteOrg: (deleteContacts: boolean) => void;
}

export const OrganisationDeleteConfirm: React.FC<Props> = ({
  deleteOrgModal,
  setDeleteOrgModal,
  executeDeleteOrg,
}) => {
  return (
    <>
      {deleteOrgModal.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
          }}>
            {/* Modal Header */}
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Trash2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  Delete Organisation
                </h3>
                <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  {deleteOrgModal.orgName} {deleteOrgModal.orgCode ? `(${deleteOrgModal.orgCode})` : ''}
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem' }}>
              {deleteOrgModal.loading ? (
                <CardDataList data={[]} renderCard={() => null} loading={true} />
              ) : deleteOrgModal.contacts.length > 0 ? (
                <div>
                  <div style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fef3c7',
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    marginBottom: '1rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#b45309', fontSize: '0.875rem' }}>
                      <AlertTriangle size={18} />
                      <span>{deleteOrgModal.contacts.length} Linked Contact{deleteOrgModal.contacts.length > 1 ? 's' : ''} Found</span>
                    </div>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.82rem', color: '#92400e', lineHeight: 1.4 }}>
                      This organisation has {deleteOrgModal.contacts.length} linked contact{deleteOrgModal.contacts.length > 1 ? 's' : ''}:{' '}
                      <strong>
                        {deleteOrgModal.contacts.map((c: any) => c.display_name || c.name || c.full_name || c.fullName || 'Contact').slice(0, 4).join(', ')}
                        {deleteOrgModal.contacts.length > 4 ? ` and ${deleteOrgModal.contacts.length - 4} more` : ''}
                      </strong>.
                    </p>
                  </div>

                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#334155', fontWeight: 600 }}>
                    When deleting this organisation, what would you like to do with the linked contacts?
                  </p>
                  <ul style={{ margin: '0 0 1rem 0', paddingLeft: '1.25rem', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.5 }}>
                    <li><strong>Keep Contacts:</strong> Deletes only the organisation. Contacts will remain in your contacts directory unlinked.</li>
                    <li><strong>Delete All:</strong> Permanently deletes the organisation AND all {deleteOrgModal.contacts.length} linked contacts.</li>
                  </ul>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: 1.5 }}>
                  Are you sure you want to delete <strong>{deleteOrgModal.orgName}</strong>? This action cannot be undone.
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.5rem',
              backgroundColor: '#f8fafc',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}>
              <button
                disabled={deleteOrgModal.submitting}
                onClick={() => setDeleteOrgModal(prev => ({ ...prev, isOpen: false }))}
                style={{
                  padding: '0.55rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#475569',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              {!deleteOrgModal.loading && (
                deleteOrgModal.contacts.length > 0 ? (
                  <>
                    <button
                      disabled={deleteOrgModal.submitting}
                      onClick={() => executeDeleteOrg(false)}
                      style={{
                        padding: '0.55rem 1rem',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#1e293b',
                        backgroundColor: '#e2e8f0',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {deleteOrgModal.submitting ? 'Processing...' : 'Keep Contacts & Delete Org'}
                    </button>
                    <button
                      disabled={deleteOrgModal.submitting}
                      onClick={() => executeDeleteOrg(true)}
                      style={{
                        padding: '0.55rem 1.1rem',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#ffffff',
                        backgroundColor: '#dc2626',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {deleteOrgModal.submitting ? 'Deleting...' : 'Delete Org & All Contacts'}
                    </button>
                  </>
                ) : (
                  <button
                    disabled={deleteOrgModal.submitting}
                    onClick={() => executeDeleteOrg(false)}
                    style={{
                      padding: '0.55rem 1.1rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      backgroundColor: '#dc2626',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {deleteOrgModal.submitting ? 'Deleting...' : 'Delete Organisation'}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
    </>
  );
};
