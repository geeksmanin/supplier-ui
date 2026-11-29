import React, { useState, useEffect } from 'react';
import { BatchDetailDrawerProps } from './BatchDetailDrawer.types';
import { BatchDetailDrawerDesktop } from './BatchDetailDrawer.desktop';
import { BatchDetailDrawerMobile } from './BatchDetailDrawer.mobile';

export const BatchDetailDrawer: React.FC<BatchDetailDrawerProps> = (props) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isMobile ? <BatchDetailDrawerMobile {...props} /> : <BatchDetailDrawerDesktop {...props} />;
};
