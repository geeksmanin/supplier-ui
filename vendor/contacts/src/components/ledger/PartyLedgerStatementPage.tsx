import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { usePartyLedgerStatementPage } from './usePartyLedgerStatementPage';
import { PartyLedgerStatementPageDesktop } from './PartyLedgerStatementPage.desktop';
import { PartyLedgerStatementPageMobile } from './PartyLedgerStatementPage.mobile';
import { VoucherEntriesDrawer } from './VoucherEntriesDrawer';

export const PartyLedgerStatementPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const view = usePartyLedgerStatementPage();

  return (
    <>
      {isDesktop ? (
        <PartyLedgerStatementPageDesktop {...view} />
      ) : (
        <PartyLedgerStatementPageMobile {...view} />
      )}

      <VoucherEntriesDrawer
        isOpen={Boolean(view.drawerVoucherId || view.drawerReference)}
        voucherId={view.drawerVoucherId}
        reference={view.drawerReference}
        onClose={() => {
          view.setDrawerVoucherId(null);
          view.setDrawerReference(null);
        }}
        onVoided={view.fetchStatement}
      />

      <ConfirmModal
        isOpen={view.voidTargetId !== null}
        title="Void & Reverse Voucher?"
        message="This marks the voucher VOIDED and posts an equal-and-opposite reversal voucher so balances remain reconciled."
        confirmText="Confirm Void"
        cancelText="Cancel"
        variant="danger"
        onConfirm={view.handleConfirmVoid}
        onCancel={() => view.setVoidTargetId(null)}
      />
    </>
  );
};
