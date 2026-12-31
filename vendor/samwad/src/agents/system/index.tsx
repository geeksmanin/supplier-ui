import React from 'react';
import { registerSamwadAgent } from '../registry';
import { SamwadAgent } from '../types';
import { SystemAgentChatStream } from './SystemAgentChatStream';

export const systemAgentConfig: SamwadAgent = {
  id: 'agent-system',
  slug: 'system',
  name: 'Samvad Assistant',
  type: 'workspace',
  description: 'Unified conversational assistant for operating branch switching, typography settings, user bio, and OTA app updates.',
  subtitle: 'Operating Branch, Appearance & System Updates',
  isVerified: true,
  isPinned: true,
  hideParticipants: true,
  searchPlaceholder: 'Ask Samvad Assistant or type command...',
  avatarBg: '#FFFFFF',
  avatarIcon: 'samwad-assistant',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'system', 'settings', 'assistant'],
  tabs: [
    {
      id: 'settings_stream',
      label: 'SYSTEM & SETTINGS STREAM',
      component: ({ onBack, isMobile }: any) => (
        <SystemAgentChatStream onBack={onBack} isMobile={isMobile} />
      ),
    },
  ],
  headerActions: [],
  quickPrompts: [
    { id: 'qp-branch', label: 'Switch Branch', prompt: 'switch branch' },
    { id: 'qp-font', label: 'Display Settings', prompt: 'change font size' },
    { id: 'qp-updates', label: 'Check Updates', prompt: 'check for updates' },
  ],
};

// Register agent automatically upon import
registerSamwadAgent(systemAgentConfig);
