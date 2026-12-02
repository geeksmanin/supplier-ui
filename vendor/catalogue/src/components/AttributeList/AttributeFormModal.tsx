import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { AttributeItem } from './useAttributes';
import { AttributeFormModalDesktop } from './AttributeFormModal.desktop';
import { AttributeFormModalMobile } from './AttributeFormModal.mobile';

export interface AttributeFormModalProps {
  editingAttrId: string | number | null;
  attributes: AttributeItem[];
  newAttrName: string;
  onNameChange: (v: string) => void;
  newAttrDesc: string;
  onDescChange: (v: string) => void;
  newParentAttrId: string;
  onParentAttrChange: (v: string) => void;
  newParentValId: string;
  onParentValChange: (v: string) => void;
  newAttrValues: string;
  onValuesChange: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export const AttributeFormModal: React.FC<AttributeFormModalProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <AttributeFormModalMobile {...props} /> : <AttributeFormModalDesktop {...props} />;
};
