import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { AttributeItem, AttributeValueItem, PaginatedValuesResult } from './useAttributes';
import { useAttributeValuesDrawer } from './useAttributeValuesDrawer';
import { AttributeValuesDrawerDesktop } from './AttributeValuesDrawer.desktop';
import { AttributeValuesDrawerMobile } from './AttributeValuesDrawer.mobile';

export interface AttributeValuesDrawerProps {
  attribute: AttributeItem;
  onClose: () => void;
  fetchValues: (attributeId: string | number, page: number, limit: number, search: string) => Promise<PaginatedValuesResult>;
  onAddValues: (attributeId: string | number, rawValue: string) => Promise<boolean>;
  onDeleteValue: (id: string | number) => Promise<boolean>;
}

export interface AttributeValuesViewProps {
  attributeName: string;
  onClose: () => void;
  search: string;
  onSearchChange: (val: string) => void;
  newVal: string;
  onNewValChange: (val: string) => void;
  onAdd: () => void;
  onDelete: (id: string | number) => void;
  items: AttributeValueItem[];
  loading: boolean;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export const AttributeValuesDrawer: React.FC<AttributeValuesDrawerProps> = ({
  attribute,
  onClose,
  fetchValues,
  onAddValues,
  onDeleteValue,
}) => {
  const isMobile = useIsMobile();
  const state = useAttributeValuesDrawer(attribute, fetchValues, onAddValues, onDeleteValue);
  const viewProps: AttributeValuesViewProps = { attributeName: attribute.name, onClose, ...state };
  return isMobile ? <AttributeValuesDrawerMobile {...viewProps} /> : <AttributeValuesDrawerDesktop {...viewProps} />;
};
