import React from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { TicketDetailDrawerProps } from './TicketDetailDrawer.types';
import { drawerStyles as styles } from './TicketDetailDrawer.styles';
import { TicketDetailSections } from './TicketDetailDrawer.sections';

export const TicketDetailDrawerMobile: React.FC<TicketDetailDrawerProps> = (props) => {
  if (!props.isOpen || !props.ticket || !props.drawerState) return null;

  return (
    <div style={styles.mobileBackdrop} onClick={props.onClose} role="dialog" aria-modal="true">
      <div style={styles.mobileSheetPanel} onClick={(e) => e.stopPropagation()}>
        <div style={styles.dragHandleBar} />

        <div style={styles.header}>
          <div style={styles.headerTitle}>
            <ShieldCheck size={20} color="#008069" />
            <span>Ticket Details</span>
          </div>
          <button style={styles.closeBtn} onClick={props.onClose} type="button" aria-label="Close details">
            <X size={20} />
          </button>
        </div>

        <TicketDetailSections
          ticket={props.ticket}
          businessInfo={props.businessInfo}
          onTransferClick={props.onTransferClick}
          onNavigateToEntity={props.onNavigateToEntity}
          onViewBusinessProfile={props.onViewBusinessProfile}
          {...props.drawerState}
        />
      </div>
    </div>
  );
};
