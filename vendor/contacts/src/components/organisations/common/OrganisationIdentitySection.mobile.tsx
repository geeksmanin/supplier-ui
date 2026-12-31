import React from 'react';
import { Building2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { OrganisationLogoUpload } from '../OrganisationLogoUpload';
import { TradeNameCombobox } from './TradeNameCombobox';
import {
  OrganisationIdentitySectionProps,
  DEFAULT_CONSTITUTION_OPTIONS,
} from './OrganisationIdentitySection.types';

export const OrganisationIdentitySectionMobile: React.FC<OrganisationIdentitySectionProps> = ({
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
  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 12,
          paddingBottom: 6,
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <Building2 size={16} color="#2563EB" />
        <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1E293B' }}>
          Organisation Identity & Legal Details
        </span>
      </div>

      {(onLogoChange || gstVerificationBox) && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'stretch', marginBottom: 12 }}>
          {onLogoChange && (
            <div style={{ flexShrink: 0 }}>
              <OrganisationLogoUpload
                logo={logo}
                onChange={(url) => onLogoChange(url)}
                disabled={disabled}
                compact={true}
              />
            </div>
          )}
          {gstVerificationBox && <div style={{ flex: 1, minWidth: 0 }}>{gstVerificationBox}</div>}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* Organisation Code */}
        {onCodeChange && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Organisation Code
            </label>
            <input
              type="text"
              value={autoGenerateCode ? '' : code}
              disabled={autoGenerateCode || disabled}
              onChange={(e) => onCodeChange(e.target.value)}
              placeholder={autoGenerateCode ? 'Auto-generated code' : 'e.g. ORG-001'}
              style={{
                width: '100%',
                height: 44,
                padding: '0 12px',
                fontSize: 13.5,
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: autoGenerateCode ? '#F1F5F9' : '#FFFFFF',
                color: '#1E293B',
                boxSizing: 'border-box',
              }}
            />
            {!isEdit && onAutoGenerateCodeChange && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 6,
                  fontSize: 12,
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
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
          <label
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 700,
              color: '#334155',
              marginBottom: 4,
            }}
          >
            Organisation Name <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <input
            type="text"
            value={name}
            disabled={disabled}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Swastik Associates Pvt Ltd"
            required
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: errors.name ? '1px solid #EF4444' : '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              boxSizing: 'border-box',
            }}
          />
          {errors.name && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.name}</div>
          )}
        </div>

        {/* Trade / Brand Name */}
        {onTradeNameChange && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Trade / Brand Name
              {tradeNameOptions.length > 1 ? ` (${tradeNameOptions.length} options)` : ''}
            </label>
            <TradeNameCombobox
              value={tradeName}
              onChange={onTradeNameChange}
              options={tradeNameOptions}
              disabled={disabled}
              placeholder="e.g. Swastik Foods"
              className=""
              style={{
                width: '100%',
                height: 44,
                padding: '0 12px',
                fontSize: 13.5,
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}

        {/* Constitution Type */}
        <div>
          <label
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 700,
              color: '#334155',
              marginBottom: 4,
            }}
          >
            Constitution Type <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <Select
            options={constitutionOptions}
            value={constitutionType}
            disabled={disabled}
            onChange={(val) => onConstitutionTypeChange(Array.isArray(val) ? val[0] : val)}
            placeholder="Select constitution..."
          />
        </div>

        {/* Organisation Group */}
        {onOrganisationGroupChange && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Organisation Group
            </label>
            <Select
              options={
                groupOptions.length > 0 ? groupOptions : [{ value: 'Default Group', label: 'Default Group' }]
              }
              value={organisationGroup}
              disabled={disabled}
              onChange={(val) => onOrganisationGroupChange(Array.isArray(val) ? val[0] : val)}
              placeholder="Select group..."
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
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Parent Company
            </label>
            <Select
              options={parentCompanyOptions}
              value={parentCompany}
              disabled={disabled}
              onChange={(val) => onParentCompanyChange(Array.isArray(val) ? val[0] : val)}
              async={asyncParentConfig}
              placeholder="Primary (Self / Independent Entity)"
            />
          </div>
        )}

        {/* Industry */}
        {onIndustryChange && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Industry
            </label>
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
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Organisation Categories
            </label>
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
              placeholder="Select categories..."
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
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Organisation Type
            </label>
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
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Business Categories
            </label>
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
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Permanent Account Number (PAN)
            </label>
            <input
              type="text"
              value={pan}
              maxLength={10}
              disabled={disabled}
              onChange={(e) => onPanChange(e.target.value.toUpperCase())}
              placeholder="e.g. AAAAA0000A"
              style={{
                width: '100%',
                height: 44,
                padding: '0 12px',
                fontSize: 13.5,
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                fontFamily: 'monospace',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}

        {/* Status */}
        {onStatusChange && (
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                color: '#334155',
                marginBottom: 4,
              }}
            >
              Status
            </label>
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
            />
          </div>
        )}
      </div>
    </div>
  );
};
