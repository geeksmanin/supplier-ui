import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePortalLogin } from '../hooks/usePortalLogin';
import { LoginDesktop } from './Login.desktop';
import { LoginMobile } from './Login.mobile';

export const Login: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = usePortalLogin();
  return isDesktop ? <LoginDesktop {...props} /> : <LoginMobile {...props} />;
};
