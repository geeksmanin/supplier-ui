import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useItemForm } from '../hooks/useItemForm';
import { ItemFormPageDesktop } from './ItemFormPage.desktop';
import { ItemFormPageMobile } from './ItemFormPage.mobile';

export const ItemFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useItemForm();

  return isDesktop ? (
    <ItemFormPageDesktop {...viewProps} />
  ) : (
    <ItemFormPageMobile {...viewProps} />
  );
};
