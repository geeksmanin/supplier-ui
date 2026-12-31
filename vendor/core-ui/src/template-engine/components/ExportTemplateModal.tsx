import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ExportTemplateModalDesktop, type ExportTemplateModalProps } from './ExportTemplateModal.desktop';
import { ExportTemplateModalMobile } from './ExportTemplateModal.mobile';

export type { ExportTemplateModalProps };

export const ExportTemplateModal: React.FC<ExportTemplateModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <ExportTemplateModalDesktop {...props} /> : <ExportTemplateModalMobile {...props} />;
};
