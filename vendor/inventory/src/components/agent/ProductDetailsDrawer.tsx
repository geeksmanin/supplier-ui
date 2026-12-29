import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { useProductDetailsDrawer } from '../../hooks/useProductDetailsDrawer';
import { ProductDetailsFullscreenMobile } from './ProductDetailsFullscreen.mobile';
import { ProductDetailsInspectorDesktop } from './ProductDetailsInspector.desktop';

export type ItemProfileProduct = AgentProductItem;

export interface ProductDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  product: AgentProductItem | null;
  agentSettings?: AgentStockSettings;
  isOnlyDefaultLocationAllowed?: boolean;
  onStockIn?: () => void;
  onStockOut?: () => void;
  onStockTransfer?: () => void;
  onShowLiveStock?: () => void;
  isMobile?: boolean;
}

export type ItemProfileDrawerProps = ProductDetailsDrawerProps;

export const ProductDetailsDrawer: React.FC<ProductDetailsDrawerProps> = (props) => {
  const mediaQueryIsMobile = useMediaQuery('(max-width: 768px)');
  const isMobile = props.isMobile !== undefined ? props.isMobile : mediaQueryIsMobile;
  const state = useProductDetailsDrawer({
    isOpen: props.isOpen,
    onClose: props.onClose,
    product: props.product,
    isMobile,
  });

  return isMobile ? (
    <ProductDetailsFullscreenMobile {...props} {...state} />
  ) : (
    <ProductDetailsInspectorDesktop {...props} {...state} />
  );
};

export const ItemProfileDrawer = ProductDetailsDrawer;
export const ItemProfileDrawerMobile = ProductDetailsFullscreenMobile;
export const ItemProfileDrawerDesktop = ProductDetailsInspectorDesktop;
export { ProductDetailsFullscreenMobile, ProductDetailsInspectorDesktop };
