import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useVariantCreateDrawer } from '../../hooks/useVariantCreateDrawer';
import { VariantCreateDrawerDesktop } from './VariantCreateDrawer.desktop';
import { VariantCreateDrawerMobile } from './VariantCreateDrawer.mobile';

interface VariantCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newVariantId?: string) => void;
  editingVariant?: any;
  preselectedProductId?: string;
  onSaveVariant?: (id: string | null, payload: any) => void;
}

export const VariantCreateDrawer: React.FC<VariantCreateDrawerProps> = (props) => {
  const isMobile = useIsMobile();
  const state = useVariantCreateDrawer(props);
  if (!props.isOpen) return null;
  const viewProps = { ...props, ...state };
  return isMobile ? <VariantCreateDrawerMobile {...viewProps} /> : <VariantCreateDrawerDesktop {...viewProps} />;
};
