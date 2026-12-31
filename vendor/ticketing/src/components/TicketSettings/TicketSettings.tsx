import React from 'react';
import { Layers, GitFork, Award, SlidersHorizontal } from 'lucide-react';
import { TicketSettingsDesktop } from './TicketSettings.desktop';
import { TicketSettingsMobile } from './TicketSettings.mobile';
import { QueryTypeManager } from './QueryTypeManager';
import { SupportLevelManager } from './SupportLevelManager';
import { FilterTabManager } from './FilterTabManager';
import { useTicketSettings } from './useTicketSettings';

export type {
  AssignmentRuleCondition,
  TicketingAssignmentRule,
  HRTeam,
  StaffMember,
  RoutingAlgorithm,
  TicketSettingsProps,
} from './TicketSettings.types';

const TABS = [
  { key: 'queries' as const, label: 'Query & Subquery Types', Icon: Layers },
  { key: 'levels' as const, label: 'Support Levels', Icon: Award },
  { key: 'filter-tabs' as const, label: 'Filter Tabs & Queues', Icon: SlidersHorizontal },
  { key: 'routing' as const, label: 'Routing & Assignment Rules', Icon: GitFork },
];

export const TicketSettings: React.FC = () => {
  const { isDesktop, currentTab, handleTabChange, settingsProps } = useTicketSettings();

  return (
    <div style={{ padding: isDesktop ? '1.25rem 1.75rem' : '0.75rem', width: '100%', boxSizing: 'border-box' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          borderBottom: '2px solid #e2e8f0',
          marginBottom: '1.5rem',
          paddingBottom: '0.25rem',
          overflowX: 'auto',
        }}
      >
        {TABS.map(({ key, label, Icon }) => {
          const active = currentTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleTabChange(key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1.2rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: active ? '#2563eb' : '#64748b',
                border: 'none',
                borderBottom: active ? '3px solid #2563eb' : '3px solid transparent',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                marginBottom: '-4px',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </div>

      {currentTab === 'queries' ? (
        <QueryTypeManager />
      ) : currentTab === 'levels' ? (
        <SupportLevelManager />
      ) : currentTab === 'filter-tabs' ? (
        <FilterTabManager />
      ) : isDesktop ? (
        <TicketSettingsDesktop {...settingsProps} />
      ) : (
        <TicketSettingsMobile {...settingsProps} />
      )}
    </div>
  );
};
