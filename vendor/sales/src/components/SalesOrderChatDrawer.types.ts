import type { SalesOrder } from './SalesOrderList';

export interface SalesOrderChatDrawerProps {
  order: SalesOrder | null;
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: string;
}

export interface SalesOrderChatDrawerViewProps {
  activeOrder: SalesOrder;
  linkedTicket: any | null;
  currentUserId: string;
  targetEntityName: string;
  targetChannelId: string;
  onClose: () => void;
  fetchCommentsForDrawer: () => Promise<any[]>;
  onSendMessage: (content: string, parentId?: string | null, files?: any[]) => Promise<any>;
}
