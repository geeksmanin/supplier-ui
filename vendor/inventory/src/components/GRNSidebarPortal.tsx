import React from 'react';
import { createPortal } from 'react-dom';
import { GRNCreateDrawerMobile } from './GRNCreateDrawer.mobile';

export const GRNSidebarPortal: React.FC<any> = (props) => {
  if (!props.showSidebar) return null;
  return createPortal(
    <>
      <div
        onClick={props.closeSidebar}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', zIndex: 99999,
        }}
      />
      <div
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: '420px',
          backgroundColor: '#ffffff', boxShadow: '-10px 0 25px rgba(0, 0, 0, 0.15)',
          zIndex: 100000, display: 'flex', flexDirection: 'column',
        }}
      >
        {props.sidebarMode === 'create' && <GRNCreateDrawerMobile sidebarTitle="Create GRN" {...props} />}
      </div>
    </>,
    document.body,
  );
};
