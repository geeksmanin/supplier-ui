import React from 'react';
import { Building2, ExternalLink } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { OrganisationLogoUpload } from '../OrganisationLogoUpload';
import { TradeNameCombobox } from './TradeNameCombobox';
import { OrganisationIdentitySectionProps, DEFAULT_CONSTITUTION_OPTIONS } from './OrganisationIdentitySection.types';
import { orgFormStyles } from '../OrganisationForm.styles';

export const OrganisationIdentitySectionDesktop: React.FC<OrganisationIdentitySectionProps> = ({
  logo = '',
  onLogoChange,
  code = '',
  onCodeChange,
  autoGenerateCode = true,
  onAutoGenerateCodeChange,
  isEdit = false,
  name,
  onNameChange,
  tradeName = '',
  onTradeNameChange,
  tradeNameOptions = [],
  constitutionType,
  onConstitutionTypeChange,
  constitutionOptions = DEFAULT_CONSTITUTION_OPTIONS,
  organisationGroup = '',
  onOrganisationGroupChange,
  groupOptions = [],
  parentCompany = 'Primary',
  onParentCompanyChange,
  parentCompanyOptions = [],
  asyncParentConfig,
  organisationsList = [],
  industry = '',
  onIndustryChange,
  industryOptions = [],
  organisationCategories = [],
  onOrganisationCategoriesChange,
  categoryOptions = [],
  organisationType = '',
  onOrganisationTypeChange,
  typeOptions = [],
  businessCategory = '',
  onBusinessCategoryChange,
  businessCategories = [],
  onBusinessCategoriesChange,
  businessCategoryOptions = [],
  pan = '',
  onPanChange,
  hidePan = false,
  status = 'Active',
  onStatusChange,
  statusOptions,
  onTriggerCreateMaster,
  gstVerificationBox,
  disabled = false,
  errors = {},
}) => {
  const selectedParentOrg = organisationsList.find((o) => o.name === parentCompany);

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={orgFormStyles.sectionTitleWrap}>
        <Building2 size={18} color="#2563EB" />
        <span style={orgFormStyles.sectionTitle}>Organisation Identity & Legal Details</span>
      </div>

      {(onLogoChange || gstVerificationBox) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: '12px',
            marginBottom: '16px',
            width: '100%',
          }}
        >
          {onLogoChange && (
            <div
              style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                boxSizing: 'border-box',
              }}
            >
              <OrganisationLogoUpload
                logo={logo}
                onChange={(url) => onLogoChange(url)}
                disabled={disabled}
                compact={true}
              />
            </div>
          )}

          {gstVerificationBox && (
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              {gstVerificationBox}
            </div>
          )}
        </div>
      )}

      <div style={orgFormStyles.fieldGrid}>
        {/* Organisation Code */}
        {onCodeChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Organisation Code</label>
            <input
              type="text"
              value={autoGenerateCode ? '' : code}
              disabled={autoGenerateCode || disabled}
              onChange={(e) => onCodeChange(e.target.value)}
              placeholder={autoGenerateCode ? 'Auto-generated code' : 'e.g. ORG-1001'}
              style={
                autoGenerateCode
                  ? { ...orgFormStyles.inputStyle, backgroundColor: '#f8fafc' }
                  : orgFormStyles.inputStyle
              }
            />
            {!isEdit && onAutoGenerateCodeChange && (
              <label style={orgFormStyles.checkLabel}>
                <input
                  type="checkbox"
                  checked={autoGenerateCode}
                  disabled={disabled}
                  onChange={(e) => onAutoGenerateCodeChange(e.target.checked)}
                />
                <span>Auto-generate Code</span>
              </label>
            )}
          </div>
        )}

        {/* Organisation Name */}
        <div>
          <label style={orgFormStyles.labelStyle}>
            Organisation Name <span style={orgFormStyles.reqStar}>*</span>
          </label>
          <input
            type="text"
            value={name}
            disabled={disabled}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Swastik Associates Pvt Ltd"
            required
            style={{
              ...orgFormStyles.inputStyle,
              borderColor: errors.name ? '#EF4444' : '#CBD5E1',
            }}
          />
          {errors.name && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.name}</div>
          )}
        </div>

        {/* Trade / Brand Name */}
        {onTradeNameChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>
              Trade / Brand Name
              {tradeNameOptions.length > 1 ? ` (${tradeNameOptions.length} options)` : ''}
            </label>
            <TradeNameCombobox value={tradeName} onChange={onTradeNameChange} options={tradeNameOptions} disabled={disabled} placeholder="e.g. Swastik Foods" className="" style={orgFormStyles.inputStyle} />
          </div>
        )}

        {/* Constitution Type */}
        <div>
          <label style={orgFormStyles.labelStyle}>
            Constitution Type <span style={orgFormStyles.reqStar}>*</span>
          </label>
          <Select
            options={constitutionOptions}
            value={constitutionType}
            disabled={disabled}
            onChange={(val) => onConstitutionTypeChange(Array.isArray(val) ? val[0] : val)}
            placeholder="Select constitution..."
            style={orgFormStyles.selectStyle}
          />
        </div>

        {/* Organisation Group */}
        {onOrganisationGroupChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Organisation Group</label>
            <Select
              options={
                groupOptions.length > 0 ? groupOptions : [{ value: 'Default Group', label: 'Default Group' }]
              }
              value={organisationGroup}
              disabled={disabled}
              onChange={(val) => onOrganisationGroupChange(Array.isArray(val) ? val[0] : val)}
              placeholder="Select group..."
              style={orgFormStyles.selectStyle}
              onCreateOption={
                onTriggerCreateMaster
                  ? (search) => {
                    onTriggerCreateMaster('organisation-groups', 'Group', (newName) => {
                      onOrganisationGroupChange(newName);
                    });
                  }
                  : undefined
              }
              createOptionText={(search) => (search ? `Create "${search}"` : 'Create new group')}
            />
          </div>
        )}

        {/* Parent Company */}
        {onParentCompanyChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Parent Company</label>
            <Select
              options={parentCompanyOptions}
              value={parentCompany}
              disabled={disabled}
              onChange={(val) => onParentCompanyChange(Array.isArray(val) ? val[0] : val)}
              async={asyncParentConfig}
              placeholder="Primary (Self / Independent Entity)"
              style={orgFormStyles.selectStyle}
            />
            {parentCompany && parentCompany !== 'Primary' && (
              <div style={{ marginTop: '0.35rem' }}>
                <a
                  href={`#/contacts-organisations/${selectedParentOrg?.id || ''}/360`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.75rem',
                    color: '#475569',
                    backgroundColor: '#f1f5f9',
                    padding: '0.3rem 0.6rem',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontWeight: 600,
                    border: '1px solid #e2e8f0',
                    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#e2e8f0';
                    e.currentTarget.style.color = '#0f172a';
                    e.currentTarget.style.borderColor = '#cbd5e1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#f1f5f9';
                    e.currentTarget.style.color = '#475569';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  <Building2 size={13} style={{ flexShrink: 0 }} />
                  <span>Parent Profile</span>
                  <ExternalLink size={11} style={{ opacity: 0.5 }} />
                </a>
              </div>
            )}
          </div>
        )}

        {/* Industry */}
        {onIndustryChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Industry</label>
            <Select
              options={
                industryOptions.length > 0
                  ? industryOptions
                  : [
                    { value: 'IT & Software', label: 'IT & Software' },
                    { value: 'Manufacturing', label: 'Manufacturing' },
                  ]
              }
              value={industry}
              disabled={disabled}
              onChange={(val) => onIndustryChange(Array.isArray(val) ? val[0] : val)}
              placeholder="Select industry..."
              style={orgFormStyles.selectStyle}
              onCreateOption={
                onTriggerCreateMaster
                  ? (search) => {
                    onTriggerCreateMaster('industries', 'Industry', (newName) => {
                      onIndustryChange(newName);
                    });
                  }
                  : undefined
              }
              createOptionText={(search) => (search ? `Create "${search}"` : 'Create new industry')}
            />
          </div>
        )}

        {/* Organisation Categories */}
        {onOrganisationCategoriesChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Organisation Categories</label>
            <Select
              options={
                categoryOptions.length > 0
                  ? categoryOptions
                  : [
                    { value: 'Enterprise', label: 'Enterprise' },
                    { value: 'SMB', label: 'SMB' },
                  ]
              }
              value={organisationCategories}
              disabled={disabled}
              onChange={(val) =>
                onOrganisationCategoriesChange(Array.isArray(val) ? val.map(String) : val ? [String(val)] : [])
              }
              multi
              placeholder="Select Categories..."
              style={orgFormStyles.selectStyle}
              onCreateOption={
                onTriggerCreateMaster
                  ? (search) => {
                    onTriggerCreateMaster('organisation-categories', 'Category', (newName) => {
                      onOrganisationCategoriesChange([...organisationCategories, newName]);
                    });
                  }
                  : undefined
              }
              createOptionText={(search) => (search ? `Create "${search}"` : 'Create new category')}
            />
          </div>
        )}

        {/* Organisation Type */}
        {onOrganisationTypeChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Organisation Type</label>
            <Select
              options={
                typeOptions.length > 0
                  ? typeOptions
                  : [
                    { value: 'Solution Partner', label: 'Solution Partner' },
                    { value: 'Vendor', label: 'Vendor' },
                    { value: 'Customer', label: 'Customer' },
                  ]
              }
              value={organisationType}
              disabled={disabled}
              onChange={(val) => onOrganisationTypeChange(Array.isArray(val) ? val[0] : val)}
              placeholder="Select type..."
              style={orgFormStyles.selectStyle}
              onCreateOption={
                onTriggerCreateMaster
                  ? (search) => {
                    onTriggerCreateMaster('organisation-types', 'Type', (newName) => {
                      onOrganisationTypeChange(newName);
                    });
                  }
                  : undefined
              }
              createOptionText={(search) => (search ? `Create "${search}"` : 'Create new type')}
            />
          </div>
        )}

        {/* Business Category / Categories */}
        {(onBusinessCategoriesChange || onBusinessCategoryChange) && (
          <div>
            <label style={orgFormStyles.labelStyle}>Business Categories</label>
            <Select
              options={businessCategoryOptions}
              value={
                businessCategories && businessCategories.length > 0
                  ? businessCategories
                  : businessCategory
                    ? [businessCategory]
                    : []
              }
              disabled={disabled}
              onChange={(val) => {
                const next = Array.isArray(val) ? val.map(String) : val ? [String(val)] : [];
                if (onBusinessCategoriesChange) onBusinessCategoriesChange(next);
                if (onBusinessCategoryChange) onBusinessCategoryChange(next[0] || '');
              }}
              multi
              placeholder="Select Business Categories..."
              style={orgFormStyles.selectStyle}
              onCreateOption={
                onTriggerCreateMaster
                  ? (search) => {
                    onTriggerCreateMaster('business-categories', 'Business Category', (newName) => {
                      if (onBusinessCategoriesChange) {
                        onBusinessCategoriesChange([...businessCategories, newName]);
                      }
                      if (onBusinessCategoryChange) {
                        onBusinessCategoryChange(newName);
                      }
                    });
                  }
                  : undefined
              }
              createOptionText={(search) =>
                search ? `Create "${search}"` : 'Create new business category'
              }
            />
          </div>
        )}

        {/* Permanent Account Number (PAN) */}
        {!hidePan && onPanChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Permanent Account Number (PAN)</label>
            <input
              type="text"
              value={pan}
              maxLength={10}
              disabled={disabled}
              onChange={(e) => onPanChange(e.target.value.toUpperCase())}
              placeholder="e.g. AAAAA0000A"
              style={{
                ...orgFormStyles.inputStyle,
                fontFamily: 'monospace',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            />
          </div>
        )}

        {/* Status */}
        {onStatusChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Status</label>
            <Select
              options={
                statusOptions || [
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                  { value: 'Pending Verification', label: 'Pending Verification' },
                ]
              }
              value={status}
              disabled={disabled}
              onChange={(val) => onStatusChange(Array.isArray(val) ? val[0] : val)}
              style={orgFormStyles.selectStyle}
            />
          </div>
        )}
      </div>
    </div>
  );
};
