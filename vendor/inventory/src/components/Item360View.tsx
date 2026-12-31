import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useItem360 } from '../hooks/useItem360';
import { Item360ViewMobile } from './Item360View.mobile';
import { Item360ViewDesktop } from './Item360View.desktop';

export interface InventoryItem360 {
  id: number;
  sku_code: { String: string; Valid: boolean } | string | null;
  variant_name?: string;
  description?: string;
}

interface Item360ViewProps {
  item: InventoryItem360 | null;
  onClose: () => void;
}

export const Item360View: React.FC<Item360ViewProps> = ({ item, onClose }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const renderProps = useItem360(item, onClose);

  if (!item) return null;

  return isDesktop
    ? <Item360ViewDesktop {...(renderProps as any)} />
    : <Item360ViewMobile {...(renderProps as any)} />;
};
