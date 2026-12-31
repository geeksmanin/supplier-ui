import React from 'react';
import { RFQListDesktop } from './RFQList.desktop';
import { RFQListMobile } from './RFQList.mobile';
import { useRFQList } from '../hooks/useRFQList';

export const RFQList: React.FC = () => {
  const { isDesktop, listProps } = useRFQList();

  return (
    <>
      <style>{`
        @keyframes rowFlash {
          0% { background-color: rgba(59, 130, 246, 0.25); }
          100% { background-color: transparent; }
        }
        .row-flash-highlight {
          animation: rowFlash 2s ease-out;
        }
      `}</style>
      {isDesktop ? <RFQListDesktop {...listProps} /> : <RFQListMobile {...listProps} />}
    </>
  );
};
