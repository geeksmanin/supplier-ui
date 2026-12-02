import React from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { StaffProfileAgent } from './StaffProfileAgent';

export const staffProfileAgentConfig: AgentConfig = {
  id: 'agent-staff-business-profile-manager',
  slug: 'business-profile-manager',
  name: 'Business Profile Manager',
  subtitle: 'Staff directory & concierge for business entities',
  description: 'Concierge agent for staff members to search, view, verify, and onboard customer and vendor business organizations.',
  isVerified: true,
  isPinned: true,
  avatarBg: '#FFFFFF',
  avatarIcon: 'business-profile-manager',
  searchPlaceholder: 'Search by company, phone, GSTIN, PAN...',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'contacts', 'business-profile-manager'],
  type: 'workspace',
  hideHeader: true,
  hideParticipants: true,
  hideSettings: true,
  component: StaffProfileAgent as any,
  tabs: [
    {
      id: 'workspace',
      label: 'BUSINESS DIRECTORY & PROFILES',
      component: ({ agent, context, onBack, onToggleSidebar, isSidebarCollapsed }: any) => {
        return React.createElement(StaffProfileAgent, {
          agent,
          context,
          onBack,
          onToggleSidebar,
          isSidebarCollapsed,
        });
      },
    },
  ],
};

// Auto-register staff agent in Agent Registry
registerAgent(staffProfileAgentConfig);

