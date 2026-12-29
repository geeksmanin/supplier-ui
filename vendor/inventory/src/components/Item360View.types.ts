export interface Item360RenderProps {
  item: any;
  onClose: () => void;
  loading: boolean;
  catalogueDetail: any;
  hubInventory: any;
  ledgerEntries: any[];
  skuStr: string;
  variantName: string;
}

export const formatLedgerDirectionLabel = (transactionType: string | undefined | null): string => {
  const lower = String(transactionType || '').toLowerCase();
  if (lower === 'add') return 'IN';
  if (lower === 'subtract') return 'OUT';
  return String(transactionType || '').toUpperCase();
};
