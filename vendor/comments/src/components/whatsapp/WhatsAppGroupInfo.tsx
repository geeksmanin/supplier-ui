import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppGroupInfoProps } from './WhatsAppGroupInfo.types';
import { WhatsAppGroupInfoMobile } from './WhatsAppGroupInfo.mobile';
import { WhatsAppGroupInfoDesktop } from './WhatsAppGroupInfo.desktop';

export const WhatsAppGroupInfo: React.FC<WhatsAppGroupInfoProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <WhatsAppGroupInfoDesktop {...props} />
  ) : (
    <WhatsAppGroupInfoMobile {...props} />
  );
};

export { WhatsAppGroupInfoMobile } from './WhatsAppGroupInfo.mobile';
export { WhatsAppGroupInfoDesktop } from './WhatsAppGroupInfo.desktop';
export type { WhatsAppGroupInfoProps, GroupMemberItem, ThreadSettings } from './WhatsAppGroupInfo.types';

