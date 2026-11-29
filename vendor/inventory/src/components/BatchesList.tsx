import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useBatchesList } from '../hooks/useBatchesList';
import { BatchesListDesktop } from './BatchesList.desktop';
import { BatchesListMobile } from './BatchesList.mobile';

export const BatchesList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const hook = useBatchesList(searchParams, setSearchParams);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile ? <BatchesListMobile {...hook} /> : <BatchesListDesktop {...hook} />;
};
