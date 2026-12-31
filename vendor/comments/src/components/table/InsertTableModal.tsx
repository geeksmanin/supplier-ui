import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TableData } from '../../types/table';
import { OrderItemLine } from '../../utils/orderTableUtils';
import { InsertTableModalDesktop } from './InsertTableModal.desktop';
import { InsertTableModalMobile } from './InsertTableModal.mobile';

export interface InsertTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (data: TableData) => void;
  orderItems?: OrderItemLine[];
  orderCaption?: string;
}

export const InsertTableModal: React.FC<InsertTableModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <InsertTableModalDesktop {...props} />;
  }
  return <InsertTableModalMobile {...props} />;
};
