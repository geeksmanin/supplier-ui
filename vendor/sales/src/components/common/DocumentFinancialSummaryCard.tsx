import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { DocumentFinancialSummaryCardProps } from './DocumentFinancialSummaryCard.types';
import { DocumentFinancialSummaryCardDesktop } from './DocumentFinancialSummaryCard.desktop';
import { DocumentFinancialSummaryCardMobile } from './DocumentFinancialSummaryCard.mobile';

export const DocumentFinancialSummaryCard: React.FC<DocumentFinancialSummaryCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <DocumentFinancialSummaryCardDesktop {...props} />
  ) : (
    <DocumentFinancialSummaryCardMobile {...props} />
  );
};
