import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import type { SubqueryType, SupportLevel } from '../../types/ticket';
import { SubqueryTypeModalDesktop } from './SubqueryTypeModal.desktop';
import { SubqueryTypeModalMobile } from './SubqueryTypeModal.mobile';

export interface SubqueryTypeModalProps {
  showSubqueryModal: boolean;
  setShowSubqueryModal: (val: boolean) => void;
  editingSubquery: SubqueryType | null;
  subqueryName: string;
  setSubqueryName: (val: string) => void;
  subqueryDesc: string;
  setSubqueryDesc: (val: string) => void;
  subqueryLevel: string;
  setSubqueryLevel: (val: string) => void;
  subquerySortOrder: number;
  setSubquerySortOrder: (val: number) => void;
  subqueryIsActive: boolean;
  setSubqueryIsActive: (val: boolean) => void;
  savingSubquery: boolean;
  supportLevels: SupportLevel[];
  handleSaveSubquery: (e: React.FormEvent) => Promise<void>;
}

export const SubqueryTypeModal: React.FC<SubqueryTypeModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <SubqueryTypeModalDesktop {...props} /> : <SubqueryTypeModalMobile {...props} />;
};
