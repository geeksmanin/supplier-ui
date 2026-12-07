import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePartyEntryFormPage, type PartyEntryFormMode } from './usePartyEntryFormPage';
import { PartyEntryFormPageDesktop } from './PartyEntryFormPage.desktop';
import { PartyEntryFormPageMobile } from './PartyEntryFormPage.mobile';

export interface PartyEntryFormPageProps {
  initialMode?: PartyEntryFormMode;
}

export const PartyEntryFormPage: React.FC<PartyEntryFormPageProps> = ({ initialMode = 'entry' }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const view = usePartyEntryFormPage(initialMode);

  return isDesktop ? (
    <PartyEntryFormPageDesktop {...view} />
  ) : (
    <PartyEntryFormPageMobile {...view} />
  );
};
