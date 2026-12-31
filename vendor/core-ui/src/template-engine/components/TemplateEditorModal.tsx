import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { TemplateEditorModalDesktop, type TemplateEditorModalProps } from './TemplateEditorModal.desktop';
import { TemplateEditorModalMobile } from './TemplateEditorModal.mobile';

export type { TemplateEditorModalProps };

export const TemplateEditorModal: React.FC<TemplateEditorModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <TemplateEditorModalDesktop {...props} /> : <TemplateEditorModalMobile {...props} />;
};
