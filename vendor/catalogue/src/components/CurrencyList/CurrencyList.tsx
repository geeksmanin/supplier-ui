import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { useCurrencyList } from '../../hooks/useCurrencyList';
import { CurrencyListDesktop } from './CurrencyList.desktop';
import { CurrencyListMobile } from './CurrencyList.mobile';

export const CurrencyList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useCurrencyList();

  useEffect(() => {
    const q = searchParams.get('search') || '';
    if (q && q !== state.searchQuery) state.setSearchQuery(q);
  }, []);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (state.searchQuery) next.set('search', state.searchQuery);
    else next.delete('search');
    next.set('page', String(state.currentPage));
    setSearchParams(next, { replace: true });
  }, [state.searchQuery, state.currentPage]);

  if (!isDesktop) {
    return <CurrencyListMobile {...state} />;
  }
  return <CurrencyListDesktop {...state} searchParams={searchParams} setSearchParams={setSearchParams} />;
};
