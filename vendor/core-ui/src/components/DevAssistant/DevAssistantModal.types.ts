export type DevAssistantTab = 'version' | 'sqlite' | 'media' | 'crashes';

export type DevAssistantViewMode = 'chat' | 'fullscreen';

export type DevChatCardType = 'version' | 'sqlite' | 'media' | 'crashes' | 'sql_result' | 'help';

export interface DevChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  cardType?: DevChatCardType;
}

export interface DevAssistantModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialTab?: DevAssistantTab;
}
