import React from 'react';
import { Button } from '@geeksman/core-ui';
import { X, Layers } from 'lucide-react';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { VoucherEntriesDrawerBody } from './VoucherEntriesDrawerBody';
import type { VoucherEntriesDrawerViewProps } from './VoucherEntriesDrawer.types';

export const VoucherEntriesDrawerDesktop: React.FC<VoucherEntriesDrawerViewProps> = (props) => (
  <div style={s.drawerBackdrop} onClick={props.onClose} role="dialog" aria-modal="true" aria-label={props.titleText}>
    <div style={s.drawerPanel} onClick={(e) => e.stopPropagation()}>
      <div style={s.drawerHeader}>
        <div style={s.toolbarActions}>
          <Layers size={18} />
          <span style={s.sectionTitle}>{props.titleText}</span>
        </div>
        <Button variant="secondary" onClick={props.onClose} aria-label="Close drawer"><X size={16} /></Button>
      </div>
      <VoucherEntriesDrawerBody {...props} />
    </div>
  </div>
);
