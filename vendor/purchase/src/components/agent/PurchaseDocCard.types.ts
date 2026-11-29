import { PurchaseAgentDoc } from '../../hooks/usePurchaseAgent';

export interface PurchaseDocCardProps {
  doc: PurchaseAgentDoc;
  index?: number;
  isSelected?: boolean;
  onClick: (doc: PurchaseAgentDoc) => void;
  onApprove?: (id: string) => void;
  onReceive?: (id: string) => void;
  onCancel?: (id: string) => void;
}

