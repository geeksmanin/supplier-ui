import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { VerificationDiscrepancyReport } from '../services/maxxerpService';
import { SalesOrderVerificationModalDesktop } from './SalesOrderVerificationModal.desktop';
import { SalesOrderVerificationModalMobile } from './SalesOrderVerificationModal.mobile';

export interface SalesOrderVerificationModalProps {
  isOpen: boolean;
  report: VerificationDiscrepancyReport | null;
  onApplyLiveRatesAndProceed: () => void;
  onProceedAsIs: () => void;
  onCancel: () => void;
}

export const SalesOrderVerificationModal: React.FC<SalesOrderVerificationModalProps> = (props) => {
  const isMobile = useIsMobile();

  if (!props.isOpen || !props.report || !props.report.hasDiscrepancies) {
    return null;
  }

  return isMobile ? (
    <SalesOrderVerificationModalMobile {...props} />
  ) : (
    <SalesOrderVerificationModalDesktop {...props} />
  );
};
