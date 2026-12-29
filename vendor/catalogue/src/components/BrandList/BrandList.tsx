import React from 'react';
import { useBrandList } from '../../hooks/useBrandList';
import { BrandListDesktop } from './BrandList.desktop';
import { BrandListMobile } from './BrandList.mobile';

export const BrandList: React.FC = () => {
  const { isMobile, props } = useBrandList();
  return isMobile ? <BrandListMobile {...props} /> : <BrandListDesktop {...props} />;
};
