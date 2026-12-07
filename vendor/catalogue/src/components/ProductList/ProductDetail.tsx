import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { ProductDetailDesktop } from './ProductDetail.desktop';
import { ProductDetailMobile } from './ProductDetail.mobile';
import { useProductDetail } from '../../hooks/useProductDetail';

export * from './ProductDetail.types';
export * from './ProductDetail.desktop';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useProductDetail(id, navigate);

  return isDesktop ? <ProductDetailDesktop {...viewProps} /> : <ProductDetailMobile {...viewProps} />;
};
