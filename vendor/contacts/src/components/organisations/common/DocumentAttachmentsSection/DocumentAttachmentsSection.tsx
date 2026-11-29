import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { DocumentAttachmentsSectionProps } from './DocumentAttachmentsSection.types';
import { DocumentAttachmentsSectionDesktop } from './DocumentAttachmentsSection.desktop';
import { DocumentAttachmentsSectionMobile } from './DocumentAttachmentsSection.mobile';

export const DocumentAttachmentsSection: React.FC<DocumentAttachmentsSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DocumentAttachmentsSectionDesktop {...props} />;
  }

  return <DocumentAttachmentsSectionMobile {...props} />;
};

export * from './DocumentAttachmentsSection.types';
export * from './DocumentAttachmentsSection.desktop';
export * from './DocumentAttachmentsSection.mobile';
