import React from 'react';
import { Input } from '@geeksman/core-ui';
import { contactListStyles } from './ContactList.styles';

interface ContactListRoleSectionProps {
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  formData: any;
  setFormData: (data: any) => void;
  isViewOnly: boolean;
}

export const ContactListRoleSection: React.FC<ContactListRoleSectionProps> = ({
  role,
  formData,
  setFormData,
  isViewOnly,
}) => {
  if (role === 'CUSTOMER') {
    return (
      <div style={contactListStyles.sectionBorder}>
        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600 }}>Customer Profile Terms</h4>
        <div style={contactListStyles.sidebarFormCol}>
          <div>
            <label style={contactListStyles.fieldLabelMedium}>Credit Limit ($)</label>
            <Input
              type="number"
              value={String(formData.credit_limit ?? 0)}
              onChange={(e) => setFormData({ ...formData, credit_limit: parseFloat(e.target.value) || 0 })}
              disabled={isViewOnly}
            />
          </div>
          <div>
            <label style={contactListStyles.fieldLabelMedium}>Payment Terms</label>
            <Input
              value={formData.payment_terms || ''}
              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
              placeholder="e.g. NET30, NET15, COD"
              disabled={isViewOnly}
            />
          </div>
          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(formData.tax_exempt)}
              onChange={(e) => setFormData({ ...formData, tax_exempt: e.target.checked })}
              disabled={isViewOnly}
            />
            Customer is Tax Exempt
          </label>
        </div>
      </div>
    );
  }

  if (role === 'SUPPLIER') {
    return (
      <div style={contactListStyles.sectionBorder}>
        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600 }}>Supplier Parameters</h4>
        <div style={contactListStyles.sidebarFormCol}>
          <div>
            <label style={contactListStyles.fieldLabelMedium}>Lead Time (Days)</label>
            <Input
              type="number"
              value={String(formData.lead_time_days ?? 0)}
              onChange={(e) => setFormData({ ...formData, lead_time_days: parseInt(e.target.value, 10) || 0 })}
              disabled={isViewOnly}
            />
          </div>
          <div>
            <label style={contactListStyles.fieldLabelMedium}>Payment Terms</label>
            <Input
              value={formData.payment_terms || ''}
              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
              placeholder="e.g. NET30, NET15, COD"
              disabled={isViewOnly}
            />
          </div>
          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(formData.preferred_supplier)}
              onChange={(e) => setFormData({ ...formData, preferred_supplier: e.target.checked })}
              disabled={isViewOnly}
            />
            Preferred Supplier
          </label>
        </div>
      </div>
    );
  }

  if (role === 'VENDOR') {
    return (
      <div style={contactListStyles.sectionBorder}>
        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600 }}>Vendor Configuration</h4>
        <div style={contactListStyles.sidebarFormCol}>
          <div>
            <label style={contactListStyles.fieldLabelMedium}>Service Category</label>
            <Input
              value={formData.service_category || ''}
              onChange={(e) => setFormData({ ...formData, service_category: e.target.value })}
              placeholder="e.g. Logistics, IT Support"
              disabled={isViewOnly}
            />
          </div>
          <div style={contactListStyles.twoColRow}>
            <div style={contactListStyles.flex1Col}>
              <label style={contactListStyles.fieldLabelMedium}>Contract Start Date</label>
              <Input
                type="date"
                value={formData.contract_start_date || ''}
                onChange={(e) => setFormData({ ...formData, contract_start_date: e.target.value })}
                disabled={isViewOnly}
              />
            </div>
            <div style={contactListStyles.flex1Col}>
              <label style={contactListStyles.fieldLabelMedium}>Contract End Date</label>
              <Input
                type="date"
                value={formData.contract_end_date || ''}
                onChange={(e) => setFormData({ ...formData, contract_end_date: e.target.value })}
                disabled={isViewOnly}
              />
            </div>
          </div>
          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(formData.preferred_vendor)}
              onChange={(e) => setFormData({ ...formData, preferred_vendor: e.target.checked })}
              disabled={isViewOnly}
            />
            Preferred Vendor
          </label>
        </div>
      </div>
    );
  }

  return null;
};
