import React from 'react';
import { StaffMember } from './WhatsAppDirectory.types';

export interface WhatsAppCreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: StaffMember[];
  onCreateGroup: (groupData: {
    name: string;
    description: string;
    memberIds: string[];
    icon?: string;
    color?: string;
  }) => void;
}
