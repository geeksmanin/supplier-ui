import React, { useCallback } from 'react';
import { QuickMasterModal, QuickMasterModalProps } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';

export interface ContactsQuickMasterModalProps extends Omit<QuickMasterModalProps, 'onValidateCode'> {
  masterType?: string;
}

export const getContactsDbType = (endpoint: string, masterType?: string): string => {
  const target = (masterType || endpoint || '').toLowerCase();
  if (target.includes('organisation-groups') || target.includes('organisation_group')) return 'organisation_group';
  if (target.includes('industries') || target.includes('industry')) return 'industry';
  if (target.includes('business-categories') || target.includes('business_category')) return 'business_category';
  if (target.includes('constitution-types') || target.includes('constitution_type')) return 'constitution_type';
  if (target.includes('organisation-categories') || target.includes('organisation_category')) return 'organisation_category';
  if (target.includes('organisation-types') || target.includes('organisation_type')) return 'organisation_type';
  if (target.includes('address-types') || target.includes('address_type')) return 'address_type';
  if (target.includes('document-types') || target.includes('document_type')) return 'document_type';
  if (target.includes('contact-types') || target.includes('contact_type')) return 'contact_type';
  if (target.includes('contact-designations') || target.includes('contact_designation')) return 'contact_designation';
  return 'organisation_group';
};

export const ContactsQuickMasterModal: React.FC<ContactsQuickMasterModalProps> = ({
  masterType,
  endpoint,
  ...props
}) => {
  const { validateCode } = usePicklistMaster();

  const handleValidateCode = useCallback(
    async (code: string): Promise<boolean> => {
      const dbType = getContactsDbType(endpoint, masterType);
      return validateCode(dbType, code);
    },
    [endpoint, masterType, validateCode]
  );

  return (
    <QuickMasterModal
      endpoint={endpoint}
      onValidateCode={handleValidateCode}
      {...props}
    />
  );
};
