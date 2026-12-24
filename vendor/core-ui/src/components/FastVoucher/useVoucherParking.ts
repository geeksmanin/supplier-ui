import { useState, useEffect, useCallback } from 'react';
import {
  VoucherLineItem,
  VoucherSummary,
  VoucherPartyOption,
} from './FastVoucherEntryLayout.types';
import { LocalDB } from '../../local-db/LocalDB';
import { LocalDBFactory } from '../../local-db/LocalDBFactory';
import { loadSqlMigrations } from '../../local-db/sqlMigrations';
import {
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
  resolveCurrentUserDB,
} from '../../local-db/legacyIdbHelper';

export interface ParkedBill {
  id: string;
  voucherType: string;
  label?: string;
  createdAt: string;
  party: VoucherPartyOption | null;
  voucherDate: string;
  items: VoucherLineItem[];
  summary: VoucherSummary;
  moreDetails?: any;
}

const LEGACY_DB_NAME = 'GeeksmanErpParkedBillsDB';
const LEGACY_STORE_NAME = 'parked_bills';

const fastVoucherUserSql = import.meta.glob('./migrations/user/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const fastVoucherAppSql = import.meta.glob('./migrations/app/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

let fastVoucherRegistered = false;
export function registerFastVoucherMigrations(): void {
  if (fastVoucherRegistered) return;
  fastVoucherRegistered = true;
  LocalDBFactory.registerMigrations('user', 'fast_voucher', loadSqlMigrations(fastVoucherUserSql));
  LocalDBFactory.registerMigrations('app', 'fast_voucher', loadSqlMigrations(fastVoucherAppSql));
}
registerFastVoucherMigrations();

const migratedParkedDbs = new Set<string>();

function getParkingDB(): LocalDB {
  return resolveCurrentUserDB() ?? LocalDBFactory.getAppDB();
}

async function ensureParkedBillsMigrated(db: LocalDB): Promise<void> {
  if (migratedParkedDbs.has(db.dbName)) return;
  try {
    const legacy = await readLegacyIndexedDBStores(LEGACY_DB_NAME, [LEGACY_STORE_NAME]);
    const entries = legacy?.[LEGACY_STORE_NAME] ?? [];
    if (entries.length > 0) {
      await db.transaction(async (tx) => {
        for (const entry of entries) {
          const b = entry.value as ParkedBill;
          if (!b?.id) continue;
          await tx.execute(
            `INSERT OR IGNORE INTO parked_bills (id, voucher_type, label, created_at, payload_json)
             VALUES (?, ?, ?, ?, ?)`,
            [
              b.id,
              b.voucherType || 'sales_voucher',
              b.label || '',
              b.createdAt || new Date().toISOString(),
              JSON.stringify(b),
            ]
          );
        }
      });
    }
    migratedParkedDbs.add(db.dbName);
    if (legacy !== null) {
      await deleteLegacyIndexedDB(LEGACY_DB_NAME);
    }
  } catch (err) {
    console.warn('[useVoucherParking] Legacy IndexedDB migration warning:', err);
  }
}

export async function migrateParkedBillsFromIDB(): Promise<void> {
  const db = getParkingDB();
  await ensureParkedBillsMigrated(db);
}

async function loadParkedBillsFromDB(voucherType: string): Promise<ParkedBill[]> {
  try {
    const db = getParkingDB();
    await ensureParkedBillsMigrated(db);
    const rows = await db.query<{ payload_json: string }>(
      `SELECT payload_json FROM parked_bills WHERE voucher_type = ? ORDER BY created_at DESC`,
      [voucherType]
    );
    return rows
      .map((r) => {
        try {
          return JSON.parse(r.payload_json) as ParkedBill;
        } catch {
          return null;
        }
      })
      .filter((b): b is ParkedBill => Boolean(b));
  } catch (err) {
    console.warn('Failed to load parked bills from SQLite:', err);
    try {
      const raw = localStorage.getItem(`parked_bills_${voucherType}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

async function saveParkedBillToDB(bill: ParkedBill): Promise<void> {
  try {
    const db = getParkingDB();
    await ensureParkedBillsMigrated(db);
    await db.execute(
      `INSERT OR REPLACE INTO parked_bills (id, voucher_type, label, created_at, payload_json)
       VALUES (?, ?, ?, ?, ?)`,
      [
        bill.id,
        bill.voucherType,
        bill.label || '',
        bill.createdAt || new Date().toISOString(),
        JSON.stringify(bill),
      ]
    );
  } catch (err) {
    console.warn('Failed to save parked bill to SQLite:', err);
  }
}

async function removeParkedBillFromDB(id: string): Promise<void> {
  try {
    const db = getParkingDB();
    await ensureParkedBillsMigrated(db);
    await db.execute(`DELETE FROM parked_bills WHERE id = ?`, [id]);
  } catch (err) {
    console.warn('Failed to remove parked bill from SQLite:', err);
  }
}

export interface UseVoucherParkingOptions {
  voucherType: string;
  onRestoreBill?: (bill: ParkedBill) => void;
}

export interface UseVoucherParkingReturn {
  parkedBills: ParkedBill[];
  parkedCount: number;
  isLoading: boolean;
  parkCurrentBill: (data: {
    party: VoucherPartyOption | null;
    voucherDate: string;
    items: VoucherLineItem[];
    summary: VoucherSummary;
    moreDetails?: any;
    label?: string;
  }) => Promise<ParkedBill | null>;
  recallBill: (id: string) => Promise<ParkedBill | null>;
  deleteBill: (id: string) => Promise<void>;
  clearAllParked: () => Promise<void>;
  refreshParkedBills: () => Promise<void>;
}

export function useVoucherParking({
  voucherType,
  onRestoreBill,
}: UseVoucherParkingOptions): UseVoucherParkingReturn {
  const [parkedBills, setParkedBills] = useState<ParkedBill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshParkedBills = useCallback(async () => {
    setIsLoading(true);
    const bills = await loadParkedBillsFromDB(voucherType);
    setParkedBills(bills);
    setIsLoading(false);
  }, [voucherType]);

  useEffect(() => {
    refreshParkedBills();
  }, [refreshParkedBills]);

  const parkCurrentBill = useCallback(
    async (data: {
      party: VoucherPartyOption | null;
      voucherDate: string;
      items: VoucherLineItem[];
      summary: VoucherSummary;
      moreDetails?: any;
      label?: string;
    }): Promise<ParkedBill | null> => {
      if (data.items.length === 0 && !data.party) {
        return null;
      }

      const newBill: ParkedBill = {
        id: `parked_${voucherType}_${data.party?.value || 'walkin'}_${Date.now()}`,
        voucherType,
        label: data.label || data.party?.label || `Held Cart (${data.items.length} items)`,
        createdAt: new Date().toISOString(),
        party: data.party,
        voucherDate: data.voucherDate,
        items: [...data.items],
        summary: { ...data.summary },
        moreDetails: data.moreDetails ? JSON.parse(JSON.stringify(data.moreDetails)) : undefined,
      };

      await saveParkedBillToDB(newBill);
      setParkedBills((prev) => [newBill, ...prev]);
      return newBill;
    },
    [voucherType]
  );

  const recallBill = useCallback(
    async (id: string): Promise<ParkedBill | null> => {
      const bill = parkedBills.find((b) => b.id === id);
      if (!bill) return null;

      await removeParkedBillFromDB(id);
      setParkedBills((prev) => prev.filter((b) => b.id !== id));
      onRestoreBill?.(bill);
      return bill;
    },
    [parkedBills, onRestoreBill]
  );

  const deleteBill = useCallback(async (id: string) => {
    await removeParkedBillFromDB(id);
    setParkedBills((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const clearAllParked = useCallback(async () => {
    for (const bill of parkedBills) {
      await removeParkedBillFromDB(bill.id);
    }
    setParkedBills([]);
  }, [parkedBills]);

  return {
    parkedBills,
    parkedCount: parkedBills.length,
    isLoading,
    parkCurrentBill,
    recallBill,
    deleteBill,
    clearAllParked,
    refreshParkedBills,
  };
}
