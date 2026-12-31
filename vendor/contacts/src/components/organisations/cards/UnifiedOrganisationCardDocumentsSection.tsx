import React from 'react';
import { FileCheck } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';

export interface UnifiedOrganisationCardDocItem {
  id?: string | number;
  name?: string;
  document_type?: string;
  doc_type?: string;
  number?: string;
  reference_number?: string;
  file_url?: string;
  file_id?: string;
}

export const UnifiedOrganisationCardDocumentsSection: React.FC<{
  documents: UnifiedOrganisationCardDocItem[];
}> = ({ documents }) => (
  <div className="business-master-section" style={{ borderBottom: 'none' }}>
    <div className="business-section-title">
      <FileCheck size={16} color="var(--primary, #008069)" />
      <span>Documents</span>
    </div>
    {documents.length > 0 ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
        {documents.map((doc, idx) => (
          <div
            key={doc.id || idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-subtle)',
              fontSize: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {doc.name || 'Document'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {doc.document_type || doc.doc_type || 'Statutory'}
                {(doc.number || doc.reference_number) && ` • #${doc.number || doc.reference_number}`}
              </div>
            </div>
            {(doc.file_url || doc.file_id) && (
              <a
                href={resolveMediaUrl(doc.file_url || doc.file_id || '')}
                target="_blank"
                rel="noopener noreferrer"
                className="business-pill-badge"
                style={{ fontSize: 10, textDecoration: 'none', color: 'var(--primary)' }}
              >
                View
              </a>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div className="business-text-muted" style={{ fontSize: 12 }}>
        No documents uploaded
      </div>
    )}
  </div>
);

