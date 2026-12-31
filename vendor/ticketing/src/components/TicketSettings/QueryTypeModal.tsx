import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import type { QueryType, SupportLevel, BrandOption } from '../../types/ticket';
import { QueryTypeModalDesktop } from './QueryTypeModal.desktop';
import { QueryTypeModalMobile } from './QueryTypeModal.mobile';

export interface QueryTypeModalProps {
  showQueryModal: boolean;
  setShowQueryModal: (val: boolean) => void;
  editingQuery: QueryType | null;
  queryName: string;
  setQueryName: (val: string) => void;
  queryDesc: string;
  setQueryDesc: (val: string) => void;
  queryLevel: string;
  setQueryLevel: (val: string) => void;
  querySortOrder: number;
  setQuerySortOrder: (val: number) => void;
  queryIsActive: boolean;
  setQueryIsActive: (val: boolean) => void;
  queryBrandIds: string[];
  setQueryBrandIds: React.Dispatch<React.SetStateAction<string[]>>;
  savingQuery: boolean;
  supportLevels: SupportLevel[];
  availableBrands: BrandOption[];
  brandsLoading: boolean;
  handleSaveQuery: (e: React.FormEvent) => Promise<void>;
}

export const QueryTypeModal: React.FC<QueryTypeModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <QueryTypeModalDesktop {...props} /> : <QueryTypeModalMobile {...props} />;
};
