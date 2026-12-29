import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useEnquiryList } from '../hooks/useEnquiryList';
import { EnquiryListDesktop } from './EnquiryList.desktop';
import { EnquiryListMobile } from './EnquiryList.mobile';

export type { Enquiry, EnquiryLine } from './EnquiryList.types';

export const EnquiryList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { sharedProps } = useEnquiryList();
  return isDesktop ? <EnquiryListDesktop {...sharedProps} /> : <EnquiryListMobile {...sharedProps} />;
};
