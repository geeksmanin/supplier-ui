import type React from 'react';
import type { OrganisationListProps } from './OrganisationList';

export interface OrganisationListDrawersProps extends OrganisationListProps {
  selectedContactDetail: any;
  setSelectedContactDetail: any;
  selectedSubscriptionDetail: any;
  setSelectedSubscriptionDetail: any;
  licAttachmentName: any;
  setLicAttachmentName: any;
  setLicensesMap: any;
  styles: Record<string, React.CSSProperties>;
}

export interface OrganisationListDrawersViewProps extends OrganisationListDrawersProps {
  handleIssueLicenseSubmit: (e: React.FormEvent) => void;
  handleMasterCreateSubmit: (e: React.FormEvent) => Promise<void>;
}
