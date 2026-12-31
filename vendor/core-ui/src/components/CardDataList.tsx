import React from 'react';
import { CardDataList as CardDataListDesktop, type CardDataListProps } from './CardDataList.desktop';

export type { CardDataListProps };

export function CardDataList<T>(props: CardDataListProps<T>): React.ReactElement {
  return <CardDataListDesktop<T> {...props} />;
}
