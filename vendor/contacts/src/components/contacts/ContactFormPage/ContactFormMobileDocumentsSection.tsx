import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormMobileDocumentsSectionProps {
  formData: any;
  isView: boolean;
  inputStyle: React.CSSProperties;
  handleChange: (fields: any) => void;
}

export const ContactFormMobileDocumentsSection: React.FC<ContactFormMobileDocumentsSectionProps> = ({
  formData,
  isView,
  inputStyle,
  handleChange,
}) => (
  <div style={contactFormStyles.mobileCard}>
    <div style={contactFormStyles.mobileBetweenHeader}>
      <h3 style={contactFormStyles.mobileSectionTitle}>Document Attachments</h3>
      {!isView && (
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            const newDoc = { document_type: 'GST_CERTIFICATE', name: '', file_id: '', file_url: '' };
            handleChange({ documents: [...formData.documents, newDoc] });
          }}
          style={contactFormStyles.addMoreBtn}
        >
          + Attach Doc
        </Button>
      )}
    </div>

    {formData.documents.map((doc: any, idx: number) => (
      <div key={doc.id || idx} style={contactFormStyles.mobileSubCard}>
        <Select
          value={doc.document_type}
          onChange={val => {
            const updated = [...formData.documents];
            updated[idx].document_type = String(val);
            handleChange({ documents: updated });
          }}
          options={[
            { value: 'GST_CERTIFICATE', label: 'GST Certificate' },
            { value: 'PAN_CARD', label: 'PAN Card' },
            { value: 'MSME_CERTIFICATE', label: 'MSME Certificate' },
            { value: 'TRADE_LICENSE', label: 'Trade License' },
            { value: 'PASSPORT', label: 'Passport' },
            { value: 'OTHER', label: 'Other Document' }
          ]}
          disabled={isView}
        />
        <input
          type="text"
          placeholder="Document Name"
          value={doc.name}
          onChange={e => {
            const updated = [...formData.documents];
            updated[idx].name = e.target.value;
            handleChange({ documents: updated });
          }}
          style={inputStyle}
          disabled={isView}
        />
      </div>
    ))}
  </div>
);
