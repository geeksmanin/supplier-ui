import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';
import { OfficialGstVerificationBoxDesktop } from './OfficialGstVerificationBox.desktop';
import { OfficialGstVerificationBoxMobile } from './OfficialGstVerificationBox.mobile';

export const OfficialGstVerificationBox: React.FC<OfficialGstVerificationBoxProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <OfficialGstVerificationBoxDesktop {...props} />;
  }
  return <OfficialGstVerificationBoxMobile {...props} />;
};
