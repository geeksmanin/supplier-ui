import React from 'react';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { DocumentSeriesFormModalDesktop } from './DocumentSeriesFormModal.desktop';
import { DocumentSeriesFormModalMobile } from './DocumentSeriesFormModal.mobile';
import type { DocumentSeriesFormModalProps } from './DocumentSeriesFormModal.types';

export type { DocumentSeriesFormModalProps } from './DocumentSeriesFormModal.types';

export const DocumentSeriesFormModal: React.FC<DocumentSeriesFormModalProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? (
    <DocumentSeriesFormModalMobile {...props} />
  ) : (
    <DocumentSeriesFormModalDesktop {...props} />
  );
};
