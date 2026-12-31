import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useRuleCreateDrawer } from '../hooks/useRuleCreateDrawer';
import { RuleCreateDrawerDesktop } from './RuleCreateDrawer.desktop';
import { RuleCreateDrawerMobile } from './RuleCreateDrawer.mobile';
import type { PricelistRule } from './PricelistList.types';

interface RuleCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  revisionId: number;
  editingRule?: PricelistRule;
}

export const RuleCreateDrawer: React.FC<RuleCreateDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess,
  revisionId,
  editingRule,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const drawerState = useRuleCreateDrawer({
    isOpen,
    onClose,
    onSuccess,
    revisionId,
    editingRule,
  });

  if (!isOpen) return null;

  const viewProps = {
    ...drawerState,
    isEditing: Boolean(editingRule),
    onClose,
    onSubmit: drawerState.handleSubmit,
  };

  return isDesktop ? (
    <RuleCreateDrawerDesktop {...viewProps} />
  ) : (
    <RuleCreateDrawerMobile {...viewProps} />
  );
};
