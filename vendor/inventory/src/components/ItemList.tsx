import React from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { useItemList } from '../hooks/useItemList';
import { ItemListDesktop } from './ItemList.desktop';
import { ItemListMobile } from './ItemList.mobile';
import { Item360View } from './Item360View';

export const ItemList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { selectedItem360, close360, open360, ...listProps } = useItemList();

  return (
    <>
      {isDesktop ? (
        <ItemListDesktop {...listProps} onItemClick={open360} />
      ) : (
        <ItemListMobile {...listProps} onItemClick={open360} />
      )}
      {selectedItem360 && createPortal(
        <Item360View item={selectedItem360} onClose={close360} />,
        document.body
      )}
    </>
  );
};
