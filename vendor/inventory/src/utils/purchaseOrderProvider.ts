export type PurchaseOrderFetcher = (poId: string) => Promise<any>;

let registeredFetcher: PurchaseOrderFetcher | null = null;

export function registerPurchaseOrderFetcher(fetcher: PurchaseOrderFetcher): void {
  registeredFetcher = fetcher;
}

export async function fetchPurchaseOrderForGRN(poId: string): Promise<any> {
  if (!registeredFetcher) {
    console.warn('[inventory-ui] No PurchaseOrderFetcher registered; cannot load PO lines.');
    return null;
  }
  return registeredFetcher(poId);
}
