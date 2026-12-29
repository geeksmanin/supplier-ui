import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useQuotationList } from '../hooks/useQuotationList';
import { QuotationListDesktop } from './QuotationList.desktop';
import { QuotationListMobile } from './QuotationList.mobile';
import { ConvertQuotationModal } from './ConvertQuotationModal';

export type { Quotation, QuotationLine } from './QuotationList.types';

export const QuotationList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { sharedProps, convertModalOpen, setConvertModalOpen, quotationToConvert, setQuotationToConvert, fetchData } = useQuotationList();

  return (
    <>
      {isDesktop ? <QuotationListDesktop {...sharedProps} /> : <QuotationListMobile {...sharedProps} />}
      <ConvertQuotationModal
        isOpen={convertModalOpen}
        onClose={() => {
          setConvertModalOpen(false);
          setQuotationToConvert(null);
        }}
        quotation={quotationToConvert}
        onConverted={() => {
          fetchData();
        }}
        onRefresh={fetchData}
      />
    </>
  );
};
