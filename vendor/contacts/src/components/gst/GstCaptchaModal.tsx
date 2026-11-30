import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { GstCaptchaModalDesktop } from './GstCaptchaModal.desktop';
import { GstCaptchaModalMobile } from './GstCaptchaModal.mobile';
import { GstCaptchaModalProps } from './GstCaptchaModal.types';

export * from './GstCaptchaModal.types';

export const GstCaptchaModal: React.FC<GstCaptchaModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <GstCaptchaModalDesktop {...props} />
  ) : (
    <GstCaptchaModalMobile {...props} />
  );
};

export default GstCaptchaModal;

