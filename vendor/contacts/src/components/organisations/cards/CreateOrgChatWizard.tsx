import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CreateOrgChatWizardDesktop } from './CreateOrgChatWizard.desktop';
import { CreateOrgChatWizardMobile } from './CreateOrgChatWizard.mobile';
import type { CreateOrgChatWizardProps, OnboardingStage } from './CreateOrgChatWizard.types';

export type { CreateOrgChatWizardProps, OnboardingStage };

export const CreateOrgChatWizard: React.FC<CreateOrgChatWizardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  return isDesktop ? (
    <CreateOrgChatWizardDesktop {...props} />
  ) : (
    <CreateOrgChatWizardMobile {...props} />
  );
};

export default CreateOrgChatWizard;
