export type PurchaseOrderFetcher = (poId: string) => Promise<any>;
export type PurchaseOrdersListFetcher = (params?: Record<string, any>) => Promise<any[]>;

let registeredFetcher: PurchaseOrderFetcher | null = null;
let registeredListFetcher: PurchaseOrdersListFetcher | null = null;

export function registerPurchaseOrderFetcher(fetcher: PurchaseOrderFetcher): void {
  registeredFetcher = fetcher;
}

export function registerPurchaseOrdersListFetcher(fetcher: PurchaseOrdersListFetcher): void {
  registeredListFetcher = fetcher;
}

export async function fetchPurchaseOrderForGRN(poId: string): Promise<any> {
  if (!registeredFetcher) {
    console.warn('[inventory-ui] No PurchaseOrderFetcher registered; cannot load PO lines.');
    return null;
  }
  return registeredFetcher(poId);
}

export async function fetchPurchaseOrdersListForGRN(params?: Record<string, any>): Promise<any[]> {
  if (!registeredListFetcher) {
    console.warn('[inventory-ui] No PurchaseOrdersListFetcher registered; cannot load PO list.');
    return [];
  }
  return registeredListFetcher(params);
}
