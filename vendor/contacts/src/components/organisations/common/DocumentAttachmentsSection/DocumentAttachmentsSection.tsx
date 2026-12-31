import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { DocumentAttachmentsSectionProps } from './DocumentAttachmentsSection.types';
import { useDocumentAttachmentsSection } from './useDocumentAttachmentsSection';
import { DocumentAttachmentsSectionDesktop } from './DocumentAttachmentsSection.desktop';
import { DocumentAttachmentsSectionMobile } from './DocumentAttachmentsSection.mobile';

export const DocumentAttachmentsSection: React.FC<DocumentAttachmentsSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useDocumentAttachmentsSection(props);

  if (isDesktop) {
    return <DocumentAttachmentsSectionDesktop {...viewProps} />;
  }

  return <DocumentAttachmentsSectionMobile {...viewProps} />;
};

export * from './DocumentAttachmentsSection.types';
export * from './useDocumentAttachmentsSection';
export * from './DocumentAttachmentsSection.desktop';
export * from './DocumentAttachmentsSection.mobile';
