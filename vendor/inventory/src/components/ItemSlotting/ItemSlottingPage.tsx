import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { useItemSlotting } from '../../hooks/useItemSlotting';
import { ItemSlottingPageDesktop } from './ItemSlottingPage.desktop';
import { ItemSlottingPageMobile } from './ItemSlottingPage.mobile';

export const ItemSlottingPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  const slottingProps = useItemSlotting();

  if (!isDesktop) {
    return (
      <ItemSlottingPageMobile
        {...slottingProps}
        onRefresh={slottingProps.refresh}
        onDeleteSlotting={slottingProps.deleteSlotting}
        onAssignSlotting={slottingProps.assignSlotting}
        onNavigate={(path: string) => navigate(path)}
      />
    );
  }

  return (
    <ItemSlottingPageDesktop
      {...slottingProps}
      onRefresh={slottingProps.refresh}
      onDeleteSlotting={slottingProps.deleteSlotting}
      onAssignSlotting={slottingProps.assignSlotting}
      onNavigate={(path: string) => navigate(path)}
    />
  );
};

export default ItemSlottingPage;
