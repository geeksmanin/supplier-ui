import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import {
  BusinessProfileSheetModalProps,
  ProfileSheetType,
} from './BusinessProfileSheetModal.types';
import { BusinessProfileSheetModalDesktop } from './BusinessProfileSheetModal.desktop';
import { BusinessProfileSheetModalMobile } from './BusinessProfileSheetModal.mobile';

export type { ProfileSheetType, BusinessProfileSheetModalProps };

export const BusinessProfileSheetModal: React.FC<BusinessProfileSheetModalProps> = (props) => {
  const isMobile = useIsMobile();
  if (!props.activeSheet) return null;

  if (isMobile) {
    return <BusinessProfileSheetModalMobile {...props} />;
  }
  return <BusinessProfileSheetModalDesktop {...props} />;
};
