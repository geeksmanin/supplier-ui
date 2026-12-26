import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useQuickMasterModal } from './useQuickMasterModal';
import type { QuickMasterModalProps } from './QuickMasterModal.types';
import { QuickMasterModalDesktop } from './QuickMasterModal.desktop';
import { QuickMasterModalMobile } from './QuickMasterModal.mobile';

export type { QuickMasterModalProps } from './QuickMasterModal.types';

export const QuickMasterModal: React.FC<QuickMasterModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useQuickMasterModal(props);

  if (!props.isOpen) return null;

  const View = isDesktop ? QuickMasterModalDesktop : QuickMasterModalMobile;
  return (
    <View
      title={props.title}
      masterTabUrl={props.masterTabUrl}
      onClose={props.onClose}
      nameInputRef={state.nameInputRef}
      name={state.name}
      setName={state.setName}
      description={state.description}
      setDescription={state.setDescription}
      autoGenerateCode={state.autoGenerateCode}
      onToggleAutoGenerate={state.handleToggleAutoGenerate}
      code={state.code}
      setCode={state.setCode}
      saving={state.saving}
      validatingCode={state.validatingCode}
      codeExists={state.codeExists}
      hasValidatedCode={state.hasValidatedCode}
      handleSave={state.handleSave}
    />
  );
};
