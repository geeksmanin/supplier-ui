import React from 'react';
import { GooglePlayStyleUpdateSheetMobile } from './GooglePlayStyleUpdateSheet.mobile';
import type { GooglePlayStyleUpdateSheetProps } from './GooglePlayStyleUpdateSheet';

export const GooglePlayStyleUpdateSheetDesktop: React.FC<GooglePlayStyleUpdateSheetProps> = (props) => {
  return <GooglePlayStyleUpdateSheetMobile {...props} />;
};
