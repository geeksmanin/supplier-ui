import React from 'react';
import { DraftBanner } from '@geeksman/core-ui';
import type { TicketFormSubProps } from './TicketForm.types';
import { ticketFormStyles as s } from './TicketForm.styles';
import {
  TicketFormContextSection,
  TicketFormDetailsSection,
} from './TicketForm.sections';
import {
  TicketFormHeader,
  QuickAddCallerDialog,
} from './TicketForm.header';

export const TicketFormDesktop: React.FC<TicketFormSubProps> = (props) => (
  <div style={s.container}>
    {!props.hideHeader && (
      <TicketFormHeader
        saving={props.saving}
        handleSave={props.handleSave}
        handleCancel={props.handleCancel}
        omniSearchQuery={props.omniSearchQuery}
        setOmniSearchQuery={props.setOmniSearchQuery}
        omniLoading={props.omniLoading}
        showOmniDropdown={props.showOmniDropdown}
        setShowOmniDropdown={props.setShowOmniDropdown}
        omniResults={props.omniResults}
        omniRef={props.omniRef}
        handleSelectOmniSubscription={props.handleSelectOmniSubscription}
        handleSelectOmniOrder={props.handleSelectOmniOrder}
        handleSelectOmniOrg={props.handleSelectOmniOrg}
      />
    )}

    {props.hasDraft && (
      <DraftBanner
        draftTime={props.draftTime}
        onRestore={props.handleRestoreDraft}
        onDiscard={props.handleDismissDraft}
      />
    )}

    <div style={s.mainCard}>
      {props.error && <div style={s.errorBanner}>⚠️ {props.error}</div>}
      <TicketFormContextSection {...props} />
      <TicketFormDetailsSection {...props} />
    </div>

    <QuickAddCallerDialog
      showAddCallerModal={props.showAddCallerModal}
      setShowAddCallerModal={props.setShowAddCallerModal}
      newCallerName={props.newCallerName}
      setNewCallerName={props.setNewCallerName}
      newCallerPhone={props.newCallerPhone}
      setNewCallerPhone={props.setNewCallerPhone}
      newCallerEmail={props.newCallerEmail}
      setNewCallerEmail={props.setNewCallerEmail}
      newCallerDesignation={props.newCallerDesignation}
      setNewCallerDesignation={props.setNewCallerDesignation}
      newCallerDepartment={props.newCallerDepartment}
      setNewCallerDepartment={props.setNewCallerDepartment}
      addingCaller={props.addingCaller}
      handleQuickAddCaller={props.handleQuickAddCaller}
    />
  </div>
);
