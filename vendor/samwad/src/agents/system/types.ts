export type ActiveCardType = 'branch' | 'appearance' | 'profile' | 'version' | 'database' | 'media' | 'agents' | 'logout' | null;

export interface SystemChatItem {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  cardType?: ActiveCardType;
  timestamp: string;
}
