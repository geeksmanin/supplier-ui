import React from 'react';
import { TaskFormModalProps } from './TaskFormModal.types';
import { TaskFormModalBody } from './TaskFormModalBody';

export const TaskFormModalMobile: React.FC<TaskFormModalProps> = (props) => (
  <TaskFormModalBody {...props} mobile={true} />
);
