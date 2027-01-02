import React from 'react';
import { Trash2, Building2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormDesktopLinkedOrgsSectionProps {
  formData: any;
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
        <div style={contactFormStyles.entryBar}>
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
          <input
            type="text"
            placeholder="Designation"
            value={draftOrgDesignation}
            onChange={e => setDraftOrgDesignation(e.target.value)}
            style={contactFormStyles.orgInput}
          />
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
              checked={draftOrgIsPrimary}
              onChange={e => setDraftOrgIsPrimary(e.target.checked)}
            /> Primary
          </label>
          <label style={contactFormStyles.orgCheckLabel}>
            <input
              type="checkbox"
              checked={draftOrgIsPOC}
              onChange={e => setDraftOrgIsPOC(e.target.checked)}
            /> POC
          </label>
          <button
            type="button"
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
              <th style={contactFormStyles.th}>Designation</th>
              <th style={contactFormStyles.th}>Department</th>
              <th style={contactFormStyles.th}>Primary</th>
              <th style={contactFormStyles.th}>POC</th>
              {!isView && <th style={contactFormStyles.thRight}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {(formData.linked_organisations || []).map((orgMap: any, idx: number) => (
              <tr key={orgMap.organisation_id || idx} style={contactFormStyles.tr}>
                <td style={contactFormStyles.tdBold}>{orgMap.organisation_name || orgMap.organisation_id}</td>
                <td style={contactFormStyles.td}>{orgMap.designation || '—'}</td>
                <td style={contactFormStyles.td}>{orgMap.department || '—'}</td>
                <td style={contactFormStyles.td}>{orgMap.is_primary ? '✅ Yes' : 'No'}</td>
                <td style={contactFormStyles.td}>{orgMap.is_poc ? '✅ Yes' : 'No'}</td>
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
            ))}
          </tbody>
        </table>
      )}
    </div>
  </div>
);
