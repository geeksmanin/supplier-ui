import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import type { LineItemDetailsModalProps } from './LineItemDetailsModal.types';
import { LineItemDetailsModalDesktop } from './LineItemDetailsModal.desktop';
import { LineItemDetailsModalMobile } from './LineItemDetailsModal.mobile';

export type { LineItemDetailsData, LineItemDetailsModalProps } from './LineItemDetailsModal.types';

export const LineItemDetailsModal: React.FC<LineItemDetailsModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  if (!props.isOpen || !props.item) return null;

  const handleOpenVariant = () => {
    if (props.item?.variant_id) {
      props.onClose();
      navigate(`/variants/${props.item.variant_id}`);
    }
  };

  return isDesktop ? (
    <LineItemDetailsModalDesktop {...props} onOpenVariant={handleOpenVariant} />
  ) : (
    <LineItemDetailsModalMobile {...props} onOpenVariant={handleOpenVariant} />
  );
};
