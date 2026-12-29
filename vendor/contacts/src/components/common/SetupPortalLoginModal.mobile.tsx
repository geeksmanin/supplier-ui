import React from 'react';
import { SetupPortalLoginModalBody, SetupPortalLoginModalBodyProps } from './SetupPortalLoginModalBody';

export const SetupPortalLoginModalMobile: React.FC<SetupPortalLoginModalBodyProps> = (props) => (
  <SetupPortalLoginModalBody {...props} isMobile={true} />
);
