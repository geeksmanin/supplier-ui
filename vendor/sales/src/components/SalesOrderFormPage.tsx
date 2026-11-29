import React, { useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesOrderFastFormPage } from './SalesOrderFastFormPage';
import { SalesOrderFormPageDesktop } from './SalesOrderFormPage.desktop';
import { SalesOrderMobileForm } from './SalesOrderMobileForm';
import { useSalesOrderForm } from '../hooks/useSalesOrderForm';

const SalesOrderClassicFormPage: React.FC<{ onSwitchToFast?: () => void }> = ({ onSwitchToFast }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useSalesOrderForm();

  if (!isDesktop) {
    return <SalesOrderMobileForm orderId={form.id} />;
  }

  return <SalesOrderFormPageDesktop form={form} onSwitchToFast={onSwitchToFast} />;
};

export const SalesOrderFormPage: React.FC = () => {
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
        mode="order"
        onSwitchToClassic={() => setViewMode('classic')}
      />
    );
  }

  return (
    <SalesOrderClassicFormPage
      onSwitchToFast={() => setViewMode('fast')}
    />
  );
};
