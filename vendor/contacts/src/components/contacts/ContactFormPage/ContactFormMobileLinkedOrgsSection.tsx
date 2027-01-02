import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormMobileLinkedOrgsSectionProps {
  formData: any;
  isView: boolean;
  inputStyle: React.CSSProperties;
  orgLabelCacheRef: React.MutableRefObject<Record<string, string>>;
  handleChange: (fields: any) => void;
}

export const ContactFormMobileLinkedOrgsSection: React.FC<ContactFormMobileLinkedOrgsSectionProps> = ({
  formData,
  isView,
  inputStyle,
  orgLabelCacheRef,
  handleChange,
}) => (
  <div style={contactFormStyles.mobileCard}>
    <div style={contactFormStyles.mobileBetweenHeader}>
      <h3 style={contactFormStyles.mobileSectionTitle}>
        Linked Organisations
      </h3>
    </div>

    {formData.linked_organisations.map((orgMap: any, idx: number) => (
      <div key={orgMap.organisation_id || idx} style={contactFormStyles.mobileSubCard}>
        <Select
          value={orgMap.organisation_id}
          onChange={val => {
            const updated = [...formData.linked_organisations];
            const newId = String(val);
            updated[idx].organisation_id = newId;
            if (orgLabelCacheRef.current[newId]) {
              updated[idx].organisation_name = orgLabelCacheRef.current[newId];
            }
            handleChange({ linked_organisations: updated });
          }}
          placeholder="Select Organisation..."
          disabled={isView}
          async={{
            url: '/contacts/organisations',
            searchParam: 'search',
            minSearchLength: 0,
            transform: (res: any) => {
              const list = res?.data || [];
              const opts = list.map((org: any) => ({
                value: org.id,
                label: `${org.name} (${org.code})`
              }));
              opts.forEach((o: any) => { orgLabelCacheRef.current[o.value] = o.label; });
              return opts;
            }
          }}
          options={orgMap.organisation_id ? [{ value: orgMap.organisation_id, label: orgMap.organisation_name || orgLabelCacheRef.current[orgMap.organisation_id] || orgMap.organisation_id }] : []}
        />
        <input
          type="text"
          placeholder="Designation (e.g. CTO)"
          value={orgMap.designation}
          onChange={e => {
            const updated = [...formData.linked_organisations];
            updated[idx].designation = e.target.value;
            handleChange({ linked_organisations: updated });
          }}
          style={inputStyle}
          disabled={isView}
        />
        <input
          type="text"
          placeholder="Department (e.g. R&D)"
          value={orgMap.department}
          onChange={e => {
            const updated = [...formData.linked_organisations];
            updated[idx].department = e.target.value;
            handleChange({ linked_organisations: updated });
          }}
          style={inputStyle}
          disabled={isView}
        />
        <div style={contactFormStyles.mobileCheckRow}>
          <label style={contactFormStyles.itemRowCheckLabel}>
            <input
              type="checkbox"
              checked={orgMap.is_primary}
              onChange={e => {
                const updated = formData.linked_organisations.map((item: any, i: number) => ({
                  ...item,
                  is_primary: i === idx ? e.target.checked : false
                }));
                handleChange({ linked_organisations: updated });
              }}
              disabled={isView}
            /> Primary
          </label>
          <label style={contactFormStyles.itemRowCheckLabel}>
            <input
              type="checkbox"
              checked={orgMap.is_poc}
              onChange={e => {
                const updated = [...formData.linked_organisations];
                updated[idx].is_poc = e.target.checked;
                handleChange({ linked_organisations: updated });
              }}
              disabled={isView}
            /> POC
          </label>
        </div>
      </div>
    ))}
    {!isView && (
      <Button
        type="button"
        variant="primary"
        onClick={() => {
          handleChange({
            linked_organisations: [
              ...formData.linked_organisations,
              { organisation_id: '', organisation_name: '', designation: '', department: '', is_primary: false, is_poc: false }
            ]
          });
        }}
        style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.85rem' }}
      >
        + Link Organisation
      </Button>
    )}
  </div>
);
