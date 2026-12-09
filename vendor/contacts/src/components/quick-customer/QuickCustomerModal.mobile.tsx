import React from 'react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { QuickCustomerFields } from './QuickCustomerFields';
import { QuickCustomerModalViewProps } from './QuickCustomerModal.types';

export const QuickCustomerModalMobile: React.FC<QuickCustomerModalViewProps> = ({
  isOpen,
  ...formProps
}) => {
  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={formProps.onClose}
      title={formProps.gstRegistered ? 'New GST Customer' : 'Walk-In Customer'}
    >
      <div data-testid="pos-quick-customer-modal" style={{ padding: '0.5rem 0.25rem' }}>
        <QuickCustomerFields {...formProps} />
      </div>
    </MobileBottomBanner>
  );
};
