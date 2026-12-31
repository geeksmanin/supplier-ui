export interface OrganisationRewardsTabProps {
  organisationId: string;
  organisationName: string;
  onBalanceUpdated?: (balance?: number) => void;
}

export interface PartyRewardEntry {
  id: number;
  voucher_id: number;
  voucher_number: string;
  transaction_date: string;
  account_code?: string;
  entry_type: 'DEBIT' | 'CREDIT';
  points?: number;
  credit_points?: number;
  debit_points?: number;
  running_balance: number;
  narration: string;
  reference: string;
  status?: 'POSTED' | 'VOIDED';
  is_reversal?: boolean;
  voucher_type?: string;
}

export interface PartyRewardStatement {
  organisation_id: string;
  opening_balance: number;
  entries: PartyRewardEntry[];
  total_earned?: number;
  period_earned?: number;
  total_spent?: number;
  period_spent?: number;
  closing_balance: number;
  total_count: number;
}
