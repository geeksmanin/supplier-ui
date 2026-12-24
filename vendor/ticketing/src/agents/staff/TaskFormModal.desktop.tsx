import React from 'react';
import { TaskFormModalProps } from './TaskFormModal.types';
import { TaskFormModalBody } from './TaskFormModalBody';

export const TaskFormModalDesktop: React.FC<TaskFormModalProps> = (props) => (
  <TaskFormModalBody {...props} mobile={false} />
);
