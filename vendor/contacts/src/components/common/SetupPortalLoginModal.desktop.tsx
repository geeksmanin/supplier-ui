import React from 'react';
import { SetupPortalLoginModalBody, SetupPortalLoginModalBodyProps } from './SetupPortalLoginModalBody';

export const SetupPortalLoginModalDesktop: React.FC<SetupPortalLoginModalBodyProps> = (props) => (
  <SetupPortalLoginModalBody {...props} isMobile={false} />
);
