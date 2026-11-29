import React, { useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesInvoiceFormPageDesktop } from './SalesInvoiceFormPage.desktop';
import { SalesInvoiceFormPageMobile } from './SalesInvoiceFormPage.mobile';
import { InvoiceItemModal } from './InvoiceItemModal';
import { SalesOrderFastFormPage } from './SalesOrderFastFormPage';
import { useSalesInvoiceForm } from '../hooks/useSalesInvoiceForm';

const SalesInvoiceClassicFormPage: React.FC<{ onSwitchToFast?: () => void }> = ({ onSwitchToFast }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    isItemModalOpen,
    setIsItemModalOpen,
    editingLineIndex,
    handleSaveModalItem,
    ...formProps
  } = useSalesInvoiceForm();

  const sharedProps = {
    ...formProps,
    onSwitchToFast,
  };

  return (
    <>
      {isDesktop ? (
        <SalesInvoiceFormPageDesktop {...sharedProps} />
      ) : (
        <SalesInvoiceFormPageMobile {...sharedProps} />
      )}
      <InvoiceItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveModalItem}
        initialItem={editingLineIndex !== null && editingLineIndex >= 0 ? formProps.formData.lines[editingLineIndex] : null}
        variants={formProps.variants}
        setVariants={formProps.setVariants}
        editIndex={editingLineIndex}
      />
    </>
  );
};

export const SalesInvoiceFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isNew = !id || id === 'new' || location.pathname.endsWith('/new');

  const [viewMode, setViewMode] = useState<'fast' | 'classic'>(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'classic') return 'classic';
    return 'fast';
  });

  if (isDesktop && isNew && viewMode === 'fast') {
    return (
      <SalesOrderFastFormPage
        mode="invoice"
        onSwitchToClassic={() => setViewMode('classic')}
      />
    );
  }

  return (
    <SalesInvoiceClassicFormPage
      onSwitchToFast={() => setViewMode('fast')}
    />
  );
};
