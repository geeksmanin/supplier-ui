import React from 'react';
import { useGroupList } from '../../hooks/useGroupList';
import { GroupListDesktop } from './GroupList.desktop';
import { GroupListMobile } from './GroupList.mobile';

export const GroupList: React.FC = () => {
  const { isMobile, props } = useGroupList();
  return isMobile ? <GroupListMobile {...props} /> : <GroupListDesktop {...props} />;
};
