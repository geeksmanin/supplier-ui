import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CommonChatStreamProps, CommonChatStreamViewProps } from './CommonChatStream.types';
import { CommonChatStreamDesktop } from './CommonChatStream.desktop';
import { CommonChatStreamMobile } from './CommonChatStream.mobile';

export * from './CommonChatStream.types';

export const CommonChatStream: React.FC<CommonChatStreamProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [inputText, setInputText] = useState('');

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || props.sending) return;
    const text = inputText;
    setInputText('');
    props.onSendMessage(text);
  };

  const handlePromptChipClick = (label: string, category: string) => {
    props.onSendMessage(label, { category });
  };

  const viewProps: CommonChatStreamViewProps = {
    ...props,
    inputText,
    onInputTextChange: setInputText,
    onSend: handleSend,
    sending: props.sending || false,
    onPromptChipClick: handlePromptChipClick,
    isSubmittingTicket: props.isSubmittingTicket || false,
    onToggleSidebar: props.onToggleSidebar,
    isSidebarCollapsed: props.isSidebarCollapsed,
    onRefresh: props.onRefresh,
    hideHeader: props.hideHeader,
  };

  return isDesktop ? <CommonChatStreamDesktop {...viewProps} /> : <CommonChatStreamMobile {...viewProps} />;
};
