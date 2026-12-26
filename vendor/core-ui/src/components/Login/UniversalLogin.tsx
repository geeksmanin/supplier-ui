import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { UniversalLoginProps } from './UniversalLogin.types';
import { UniversalLoginDesktop } from './UniversalLogin.desktop';
import { UniversalLoginMobile } from './UniversalLogin.mobile';
import { useUniversalLogin } from './useUniversalLogin';

export const UniversalLogin: React.FC<UniversalLoginProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const sharedProps = useUniversalLogin(props);

  return isDesktop ? (
    <UniversalLoginDesktop {...sharedProps} />
  ) : (
    <UniversalLoginMobile {...sharedProps} />
  );
};
