export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface Transaction {
  id: number;
  amount: number;
  date: string; // YYYY-MM-DD
  categoryId: number;
  note: string;
  created_at: string;
}

export interface TransactionWithCategory extends Transaction {
  categoryName: string;
  categoryColor: string;
}

export type LoanDirection = 'lent' | 'owed';

export interface Loan {
  id: number;
  direction: LoanDirection;
  person_name: string;
  amount: number;
  date: string; // YYYY-MM-DD
  reason: string;
  urgency: number; // 0, 1, 2, 3
  returned: number; // 0 or 1 (SQLite boolean)
  created_at: string;
}

export interface LoanTotals {
  totalLent: number;
  totalOwed: number;
  urgentCount: number;
}

export interface MonthlySpend {
  day: number;
  amount: number;
}
