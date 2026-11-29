import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePartyLedgerListPage } from './usePartyLedgerListPage';
import { PartyLedgerListDesktop } from './PartyLedgerList.desktop';
import { PartyLedgerListMobile } from './PartyLedgerList.mobile';
import { VoucherEntriesDrawer } from './VoucherEntriesDrawer';

export const PartyLedgerList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const view = usePartyLedgerListPage();

  return (
    <>
      {isDesktop ? <PartyLedgerListDesktop {...view} /> : <PartyLedgerListMobile {...view} />}
      <VoucherEntriesDrawer
        isOpen={Boolean(view.drawerRef)}
        reference={view.drawerRef}
        onClose={() => view.setDrawerRef(null)}
        onVoided={view.fetchLedgers}
      />
    </>
  );
};
