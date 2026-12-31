import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StaffMember } from './ChatHub.types';
import { CreateGroupModalDesktop } from './CreateGroupModal.desktop';
import { CreateGroupModalMobile } from './CreateGroupModal.mobile';

export interface CreateGroupModalProps {
  showCreateGroupModal: boolean;
  setShowCreateGroupModal: (show: boolean) => void;
  selectedStaffMembers: string[];
  setSelectedStaffMembers: React.Dispatch<React.SetStateAction<string[]>>;
  staffSearchQuery: string;
  setStaffSearchQuery: (query: string) => void;
  filteredStaffList: StaffMember[];
  handleStartDirectChat: (staff: StaffMember) => void;
  handleCreateGroup: (e: React.FormEvent) => void;
  newGroupName: string;
  setNewGroupName: (name: string) => void;
  newGroupDescription: string;
  setNewGroupDescription: (desc: string) => void;
  creatingGroup: boolean;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <CreateGroupModalDesktop {...props} />;
  }
  return <CreateGroupModalMobile {...props} />;
};
