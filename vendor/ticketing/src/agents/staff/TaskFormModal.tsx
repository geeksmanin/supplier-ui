import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TaskFormModalProps } from './TaskFormModal.types';
import { TaskFormModalDesktop } from './TaskFormModal.desktop';
import { TaskFormModalMobile } from './TaskFormModal.mobile';

export const TaskFormModal: React.FC<TaskFormModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <TaskFormModalDesktop {...props} /> : <TaskFormModalMobile {...props} />;
};
