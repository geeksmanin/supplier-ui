import { AgentProductItem } from '../../hooks/useInventoryAgent';

export interface LiveStockProductSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: AgentProductItem) => void;
  onSearchProducts?: (query: string) => Promise<AgentProductItem[]>;
  initialItems?: AgentProductItem[];
}

