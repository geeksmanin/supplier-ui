import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SetupPortalLoginModalDesktop } from './SetupPortalLoginModal.desktop';
import { SetupPortalLoginModalMobile } from './SetupPortalLoginModal.mobile';
import { SetupPortalLoginModalProps, useSetupPortalLoginModal } from './useSetupPortalLoginModal';

export const SetupPortalLoginModal: React.FC<SetupPortalLoginModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useSetupPortalLoginModal(props);

  if (!props.person) return null;

  const sharedProps = {
    person: props.person,
    password: state.password,
    setPassword: state.setPassword,
    saving: state.saving,
    errorMsg: state.errorMsg,
    successMsg: state.successMsg,
    canSubmit: state.canSubmit,
    onClose: props.onClose,
    onSubmit: state.handleSubmit,
  };

  return isDesktop ? (
    <SetupPortalLoginModalDesktop {...sharedProps} />
  ) : (
    <SetupPortalLoginModalMobile {...sharedProps} />
  );
};
