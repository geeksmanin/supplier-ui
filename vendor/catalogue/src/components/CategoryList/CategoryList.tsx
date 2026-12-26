import React from 'react';
import { useCategoryList } from '../../hooks/useCategoryList';
import { CategoryListDesktop } from './CategoryList.desktop';
import { CategoryListMobile } from './CategoryList.mobile';

export const CategoryList: React.FC = () => {
  const { isMobile, props } = useCategoryList();
  return isMobile ? <CategoryListMobile {...props} /> : <CategoryListDesktop {...props} />;
};
