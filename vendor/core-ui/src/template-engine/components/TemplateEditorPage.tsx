import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { TemplateEditorPageDesktop, type TemplateEditorFetchOptions, type TemplateEditorPageProps } from './TemplateEditorPage.desktop';
import { TemplateEditorPageMobile } from './TemplateEditorPage.mobile';

export type { TemplateEditorFetchOptions, TemplateEditorPageProps };

export const TemplateEditorPage: React.FC<TemplateEditorPageProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <TemplateEditorPageDesktop {...props} /> : <TemplateEditorPageMobile {...props} />;
};
