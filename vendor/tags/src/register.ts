import React from 'react';
import { UIRegistry, Automations3DIcon } from '@geeksman/core-ui';
import { RuleList } from './components/RuleList';
import { RuleFormPage } from './components/RuleFormPage';
import { RuleExecutionLogs } from './components/RuleExecutionLogs';

export function registerTagsModule() {
  // 1. Register Routes
  UIRegistry.registerRoute({
    path: '/rules',
    element: React.createElement(RuleList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/rules/create',
    element: React.createElement(RuleFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/rules/:id/edit',
    element: React.createElement(RuleFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/rules/logs',
    element: React.createElement(RuleExecutionLogs),
    isProtected: true,
  });

  // 2. Register Navigation Items
  // Parent Main Nav Item for Automations / Rules
  UIRegistry.registerNavItem({
    id: 'automations-main',
    label: 'Automations',
    path: '/rules',
    icon: React.createElement(Automations3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    iconColor: '#ffffff',
    sublabel: 'Rules & Triggers',
  });

  // Sub-navigation under Automations
  UIRegistry.registerNavItem({
    id: 'automations-rules',
    label: 'Rule Engine',
    path: '/rules',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
      React.createElement('line', { x1: '4', y1: '21', x2: '4', y2: '14' }),
      React.createElement('line', { x1: '4', y1: '10', x2: '4', y2: '3' }),
      React.createElement('line', { x1: '12', y1: '21', x2: '12', y2: '12' }),
      React.createElement('line', { x1: '12', y1: '8', x2: '12', y2: '3' }),
      React.createElement('line', { x1: '20', y1: '21', x2: '20', y2: '16' }),
      React.createElement('line', { x1: '20', y1: '12', x2: '20', y2: '3' }),
      React.createElement('line', { x1: '1', y1: '14', x2: '7', y2: '14' }),
      React.createElement('line', { x1: '9', y1: '8', x2: '15', y2: '8' }),
      React.createElement('line', { x1: '17', y1: '16', x2: '23', y2: '16' })
    ),
    section: 'extended',
    parentId: 'automations-main',
  });

  UIRegistry.registerNavItem({
    id: 'automations-logs',
    label: 'Execution Logs',
    path: '/rules/logs',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
      React.createElement('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
      React.createElement('polyline', { points: '14 2 14 8 20 8' }),
      React.createElement('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
      React.createElement('line', { x1: '16', y1: '17', x2: '8', y2: '17' }),
      React.createElement('polyline', { points: '10 9 9 9 8 9' })
    ),
    section: 'extended',
    parentId: 'automations-main',
  });

  // 3. Register Global Search Items (Ctrl+K)
  UIRegistry.registerSearchItem({
    id: 'automations-rules-search',
    title: 'Automations & Rule Engine',
    description: 'Configure event-driven business rules, triggers, and automated workflows',
    category: 'Automations',
    keywords: ['automations', 'rules', 'rule engine', 'triggers', 'event rules', 'workflows'],
    action: (navigate) => navigate('/rules')
  });

  UIRegistry.registerSearchItem({
    id: 'automations-create-search',
    title: '+ Create Automation Rule',
    description: 'Build a new event-triggered automation rule with condition groups and action chaining',
    category: 'Automations',
    keywords: ['create rule', 'new automation', 'add trigger', 'new workflow', 'rule builder'],
    action: (navigate) => navigate('/rules/create')
  });

  UIRegistry.registerSearchItem({
    id: 'automations-logs-search',
    title: 'Rule Execution Audit Logs',
    description: 'View real-time event evaluation traces, trigger timestamps, and action execution statuses',
    category: 'Automations',
    keywords: ['rule logs', 'execution logs', 'audit logs', 'trigger history', 'automation logs'],
    action: (navigate) => navigate('/rules/logs')
  });
}
