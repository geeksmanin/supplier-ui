import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AuthorizedContactSectionProps } from './AuthorizedContactSection.types';
import { useAuthorizedContactSection } from './useAuthorizedContactSection';
import { AuthorizedContactSectionDesktop } from './AuthorizedContactSection.desktop';
import { AuthorizedContactSectionMobile } from './AuthorizedContactSection.mobile';

export const AuthorizedContactSection: React.FC<AuthorizedContactSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useAuthorizedContactSection(props);

  if (isDesktop) {
    return <AuthorizedContactSectionDesktop {...viewProps} />;
  }
  return <AuthorizedContactSectionMobile {...viewProps} />;
};
