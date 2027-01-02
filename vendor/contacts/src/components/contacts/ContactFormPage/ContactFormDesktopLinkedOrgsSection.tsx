import React from 'react';
import { Trash2, Building2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { DesignationSelect } from '../common/DesignationSelect';
import { contactFormStyles } from './ContactForm.styles';
import { ContactFormData, LinkedOrganisationItem } from './contactForm.types';

interface ContactFormDesktopLinkedOrgsSectionProps {
  formData: ContactFormData;
  isView: boolean;
  orgLabelCacheRef: React.MutableRefObject<Record<string, string>>;
  draftOrgId: string;
  setDraftOrgId: (v: string) => void;
  draftOrgName: string;
  setDraftOrgName: (v: string) => void;
  draftOrgDesignation: string;
  setDraftOrgDesignation: (v: string) => void;
  draftOrgDepartment: string;
  setDraftOrgDepartment: (v: string) => void;
  draftOrgIsPrimary: boolean;
  setDraftOrgIsPrimary: (v: boolean) => void;
  draftOrgIsPOC: boolean;
  setDraftOrgIsPOC: (v: boolean) => void;
  handleAddLinkedOrg: () => void;
  handleUpdateLinkedOrg: (idx: number, updates: Partial<LinkedOrganisationItem>) => void;
  handleRemoveLinkedOrg: (idx: number) => void;
}

export const ContactFormDesktopLinkedOrgsSection: React.FC<ContactFormDesktopLinkedOrgsSectionProps> = ({
  formData,
  isView,
  orgLabelCacheRef,
  draftOrgId,
  setDraftOrgId,
  draftOrgName,
  setDraftOrgName,
  draftOrgDesignation,
  setDraftOrgDesignation,
  draftOrgDepartment,
  setDraftOrgDepartment,
  draftOrgIsPrimary,
  setDraftOrgIsPrimary,
  draftOrgIsPOC,
  setDraftOrgIsPOC,
  handleAddLinkedOrg,
  handleUpdateLinkedOrg,
  handleRemoveLinkedOrg,
}) => (
  <div style={contactFormStyles.orgSection}>
    <div style={contactFormStyles.orgSectionHeader}>
      <Building2 size={18} color="#1a56db" />
      <h3 style={contactFormStyles.orgSectionTitle}>
        Linked Organisations, Designations & Departments
      </h3>
    </div>
    <div style={contactFormStyles.orgCardWrap}>
      {!isView && (
        <div data-testid="linked-orgs-entry-bar" style={contactFormStyles.entryBar}>
          <div style={contactFormStyles.orgSelectWrap}>
            <Select
              placeholder="Select Organisation..."
              value={draftOrgId}
              onChange={val => {
                const newId = String(Array.isArray(val) ? val[0] : val);
                setDraftOrgId(newId);
                if (orgLabelCacheRef.current[newId]) {
                  setDraftOrgName(orgLabelCacheRef.current[newId]);
                }
              }}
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
              options={draftOrgId ? [{ value: draftOrgId, label: draftOrgName || draftOrgId }] : []}
            />
          </div>
          <div style={{ flex: 1, minWidth: '170px' }}>
            <DesignationSelect
              testId="draft-designation-select"
              value={draftOrgDesignation}
              onChange={setDraftOrgDesignation}
              placeholder="Select Designation *"
            />
          </div>
          <input
            type="text"
            placeholder="Department"
            value={draftOrgDepartment}
            onChange={e => setDraftOrgDepartment(e.target.value)}
            style={contactFormStyles.orgInput}
          />
          <label style={contactFormStyles.orgCheckLabel}>
            <input
              type="checkbox"
              data-testid="draft-org-primary-checkbox"
              checked={draftOrgIsPrimary}
              onChange={e => setDraftOrgIsPrimary(e.target.checked)}
            /> Primary
          </label>
          <label style={contactFormStyles.orgCheckLabel}>
            <input
              type="checkbox"
              data-testid="draft-org-poc-checkbox"
              checked={draftOrgIsPOC}
              onChange={e => setDraftOrgIsPOC(e.target.checked)}
            /> POC
          </label>
          <button
            type="button"
            data-testid="btn-link-organisation"
            onClick={handleAddLinkedOrg}
            style={contactFormStyles.primaryBtnAdd}
          >
            + Link Organisation
          </button>
        </div>
      )}

      {(formData.linked_organisations || []).length > 0 && (
        <table style={contactFormStyles.tableMarginTop}>
          <thead>
            <tr style={contactFormStyles.tableHeaderRow}>
              <th style={contactFormStyles.th}>Organisation</th>
              <th style={contactFormStyles.th}>Designation *</th>
              <th style={contactFormStyles.th}>Department</th>
              <th style={contactFormStyles.th}>Primary</th>
              <th style={contactFormStyles.th}>POC</th>
              {!isView && <th style={contactFormStyles.thRight}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {(formData.linked_organisations || []).map((orgMap: LinkedOrganisationItem, idx: number) => {
              const rowKey = String(orgMap.organisation_id || orgMap.id || orgMap.organisation_name || 'row');
              return (
                <tr key={rowKey} data-testid={`linked-org-row-${rowKey}`} style={contactFormStyles.tr}>
                  <td style={contactFormStyles.tdBold}>{orgMap.organisation_name || orgMap.organisation_id}</td>
                  <td style={contactFormStyles.td}>
                    {isView ? (
                      orgMap.designation || '—'
                    ) : (
                      <DesignationSelect
                        compact
                        testId={`linked-org-designation-${rowKey}`}
                        value={orgMap.designation || ''}
                        onChange={(val) => handleUpdateLinkedOrg(idx, { designation: val })}
                        placeholder="Select Designation *"
                      />
                    )}
                  </td>
                  <td style={contactFormStyles.td}>
                    {isView ? (
                      orgMap.department || '—'
                    ) : (
                      <input
                        type="text"
                        data-testid={`linked-org-department-${rowKey}`}
                        placeholder="Department"
                        value={orgMap.department || ''}
                        onChange={(e) => handleUpdateLinkedOrg(idx, { department: e.target.value })}
                        style={{ ...contactFormStyles.orgInput, minWidth: '110px', width: '100%' }}
                      />
                    )}
                  </td>
                  <td style={contactFormStyles.td}>
                    {isView ? (
                      orgMap.is_primary ? '✅ Yes' : 'No'
                    ) : (
                      <label style={contactFormStyles.orgCheckLabel}>
                        <input
                          type="checkbox"
                          data-testid={`linked-org-primary-${rowKey}`}
                          checked={Boolean(orgMap.is_primary)}
                          onChange={(e) => handleUpdateLinkedOrg(idx, { is_primary: e.target.checked })}
                        />
                        <span>{orgMap.is_primary ? 'Yes' : 'No'}</span>
                      </label>
                    )}
                  </td>
                  <td style={contactFormStyles.td}>
                    {isView ? (
                      orgMap.is_poc ? '✅ Yes' : 'No'
                    ) : (
                      <label style={contactFormStyles.orgCheckLabel}>
                        <input
                          type="checkbox"
                          data-testid={`linked-org-poc-${rowKey}`}
                          checked={Boolean(orgMap.is_poc)}
                          onChange={(e) => handleUpdateLinkedOrg(idx, { is_poc: e.target.checked })}
                        />
                        <span>{orgMap.is_poc ? 'Yes' : 'No'}</span>
                      </label>
                    )}
                  </td>
                  {!isView && (
                    <td style={contactFormStyles.tdRight}>
                      <button
                        type="button"
                        onClick={() => handleRemoveLinkedOrg(idx)}
                        style={contactFormStyles.trashBtn}
                        title="Remove Link"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  </div>
);
