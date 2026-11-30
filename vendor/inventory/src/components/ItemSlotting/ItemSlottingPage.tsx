import React, { useState, useEffect } from 'react';
import { useItemSlotting } from '../../hooks/useItemSlotting';
import { ItemSlottingPageDesktop } from './ItemSlottingPage.desktop';
import { ItemSlottingPageMobile } from './ItemSlottingPage.mobile';

export const ItemSlottingPage: React.FC = () => {
  const [isMobile, setIsMobile] = useState<boolean>(() => window.innerWidth < 768);
  const slottingProps = useItemSlotting();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isMobile) {
    return (
      <ItemSlottingPageMobile
        {...slottingProps}
        onRefresh={slottingProps.refresh}
        onDeleteSlotting={slottingProps.deleteSlotting}
        onAssignSlotting={slottingProps.assignSlotting}
      />
    );
  }

  return (
    <ItemSlottingPageDesktop
      {...slottingProps}
      onRefresh={slottingProps.refresh}
      onDeleteSlotting={slottingProps.deleteSlotting}
      onAssignSlotting={slottingProps.assignSlotting}
    />
  );
};

export default ItemSlottingPage;

