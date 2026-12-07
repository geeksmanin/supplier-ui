import { useState, useEffect, useCallback } from 'react';
import {
  checkMaxxStatus,
  fetchMaxxPDTO,
  fetchMaxxStock,
  MaxxPDTOData,
} from '../services/maxxerpService';

export interface UseMaxxRatesAndStockResult {
  isMaxxEnabled: boolean;
  pdto: MaxxPDTOData | null;
  stock: number | null;
  loading: boolean;
  refetch: (force?: boolean) => Promise<void>;
}

export const useMaxxRatesAndStock = (
  productId?: number | string,
  accountId?: number | string
): UseMaxxRatesAndStockResult => {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [pdto, setPdto] = useState<MaxxPDTOData | null>(null);
  const [stock, setStock] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(
    async (force: boolean = false) => {
      const numPId = Number(productId);
      if (!numPId || isNaN(numPId) || numPId <= 0) {
        setPdto(null);
        setStock(null);
        return;
      }

      const enabled = await checkMaxxStatus();
      setIsMaxxEnabled(enabled);
      if (!enabled) {
        setPdto(null);
        setStock(null);
        return;
      }

      setLoading(true);
      try {
        const [pdtoRes, stockRes] = await Promise.all([
          fetchMaxxPDTO(numPId, accountId, force),
          fetchMaxxStock(numPId, force),
        ]);
        setPdto(pdtoRes);
        setStock(stockRes);
      } catch (err) {
        console.error('Error in useMaxxRatesAndStock:', err);
      } finally {
        setLoading(false);
      }
    },
    [productId, accountId]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  return {
    isMaxxEnabled,
    pdto,
    stock,
    loading,
    refetch: loadData,
  };
};
